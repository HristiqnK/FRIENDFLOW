import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { DragDropContext, Draggable, Droppable } from "react-beautiful-dnd";
import PageWrapper from "../components/layout/PageWrapper";
import Modal from "../components/ui/Modal";
import useEvent from "../hooks/useEvent";
import usePoll from "../hooks/usePoll";
import useSocket from "../hooks/useSocket";
import useTasks from "../hooks/useTasks";
import useAuth from "../hooks/useAuth";
import eventService from "../services/eventService";
import participantService from "../services/participantService";
import planService from "../services/planService";
import uploadService from "../services/uploadService";
import ParticipantsList from "../components/participants/ParticipantsList";
import InviteModal from "../components/participants/InviteModal";
import PlanSection from "../components/plan/PlanSection";
import AddSectionButton from "../components/plan/AddSectionButton";
import PollCard from "../components/polls/PollCard";
import CreatePollModal from "../components/polls/CreatePollModal";
import TaskList from "../components/tasks/TaskList";
import CreateTaskModal from "../components/tasks/CreateTaskModal";

const tabs = [
  { id: "plan", label: "План" },
  { id: "polls", label: "Гласувания" },
  { id: "tasks", label: "Задачи" },
  { id: "participants", label: "Участници" },
];

export default function EventDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { isEventsLoading } = useEvent();
  const { connect, disconnect } = useSocket();
  const { polls, isPollsLoading, pollsError, loadPolls, createPoll, votePoll, withdrawVote, closePoll, deletePoll, mergePollFromSocket } = usePoll();
  const { tasks, isTasksLoading, tasksError, loadTasks, createTask, updateTaskStatus, deleteTask, mergeTaskFromSocket } = useTasks();

  const [activeTab, setActiveTab] = useState("plan");
  const [taskFilter, setTaskFilter] = useState("all");
  const [event, setEvent] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [sections, setSections] = useState([]);
  const [images, setImages] = useState([]);
  const [error, setError] = useState("");
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [isInviting, setIsInviting] = useState(false);
  const [inviteError, setInviteError] = useState("");
  const [inviteUrl, setInviteUrl] = useState("");
  const [isMutatingSection, setIsMutatingSection] = useState(false);
  const [isCreatePollOpen, setIsCreatePollOpen] = useState(false);
  const [isCreateTaskOpen, setIsCreateTaskOpen] = useState(false);
  const [confirmState, setConfirmState] = useState({ isOpen: false, title: "", message: "", action: null });
  const [coverUploading, setCoverUploading] = useState(false);
  const coverFileRef = useRef(null);

  const isOrganizer = useMemo(
    () => participants.some((participant) => participant.userId === user?.id && participant.role === "organizer"),
    [participants, user]
  );

  const visibleTasks = useMemo(() => {
    if (taskFilter === "all") return tasks;
    return tasks.filter((task) => task.status === taskFilter);
  }, [tasks, taskFilter]);

  const pollsBySection = useMemo(() => {
    const map = new Map();
    polls.forEach((poll) => {
      const key = poll.sectionId || "general";
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(poll);
    });
    return map;
  }, [polls]);

  const tasksBySection = useMemo(() => {
    const map = new Map();
    tasks.forEach((task) => {
      const key = task.sectionId || "general";
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(task);
    });
    return map;
  }, [tasks]);

  const loadData = async () => {
    setError("");
    try {
      const [eventResponse, participantsResponse, sectionsResponse, imagesResponse] = await Promise.all([
        eventService.getById(id),
        participantService.list(id),
        planService.list(id),
        uploadService.listEventImages(id),
      ]);
      setEvent(eventResponse.event);
      setParticipants(participantsResponse.participants);
      setSections(sectionsResponse.sections);
      setImages(imagesResponse.images);
      await Promise.all([loadPolls(id), loadTasks(id)]);
    } catch (loadError) {
      setError(loadError.response?.data?.message || "Неуспешно зареждане на срещата.");
    }
  };

  useEffect(() => {
    loadData();
  }, [id]);

  useEffect(() => {
    const socket = connect();
    socket.emit("join_event_room", { eventId: id });
    socket.on("poll_vote_updated", ({ results }) => mergePollFromSocket(results));
    socket.on("task_status_changed", ({ task }) => mergeTaskFromSocket(task));

    return () => {
      socket.emit("leave_event_room", { eventId: id });
      socket.off("poll_vote_updated");
      socket.off("task_status_changed");
      disconnect();
    };
  }, [id, connect, disconnect, mergePollFromSocket, mergeTaskFromSocket]);

  const askConfirm = (title, message, action) => {
    setConfirmState({ isOpen: true, title, message, action });
  };

  const handleInvite = async (email) => {
    setIsInviting(true);
    setInviteError("");
    try {
      const data = await participantService.invite(id, email);
      setInviteUrl(data.inviteUrl);
      toast.success("Поканата е изпратена.");
    } catch (inviteRequestError) {
      setInviteError(inviteRequestError.response?.data?.message || "Неуспешно изпращане на покана.");
    } finally {
      setIsInviting(false);
    }
  };

  const addSection = async (payload) => {
    setIsMutatingSection(true);
    try {
      const response = await planService.create(id, payload);
      setSections((prev) => [...prev, response.section]);
      toast.success("Секцията е добавена.");
    } catch (requestError) {
      toast.error(requestError.response?.data?.message || "Неуспешно добавяне на секция.");
    } finally {
      setIsMutatingSection(false);
    }
  };

  const saveSection = async (sectionId, payload) => {
    try {
      const response = await planService.update(id, sectionId, payload);
      setSections((prev) => prev.map((item) => (item.id === sectionId ? response.section : item)));
      toast.success("Секцията е обновена.");
    } catch (requestError) {
      toast.error(requestError.response?.data?.message || "Неуспешно обновяване на секция.");
    }
  };

  const removeSection = async (sectionId) => {
    try {
      await planService.remove(id, sectionId);
      setSections((prev) => prev.filter((item) => item.id !== sectionId));
      setImages((prev) => prev.filter((image) => image.sectionId !== sectionId));
      toast.success("Секцията е изтрита.");
    } catch (requestError) {
      toast.error(requestError.response?.data?.message || "Неуспешно изтриване на секция.");
    }
  };

  const uploadSectionImage = async (eventId, sectionId, file) => {
    try {
      const response = await uploadService.uploadSectionImage(eventId, sectionId, file);
      setImages((prev) => [response.image, ...prev]);
      toast.success("Снимката е качена.");
    } catch (requestError) {
      toast.error(requestError.response?.data?.message || "Неуспешно качване на снимка.");
    }
  };

  const removeImage = async (imageId) => {
    try {
      await uploadService.deleteImage(imageId);
      setImages((prev) => prev.filter((image) => image.id !== imageId));
      toast.success("Снимката е изтрита.");
    } catch (requestError) {
      toast.error(requestError.response?.data?.message || "Неуспешно изтриване на снимка.");
    }
  };

  const onDragEnd = async (result) => {
    if (!result.destination) return;
    const updated = [...sections];
    const [moved] = updated.splice(result.source.index, 1);
    updated.splice(result.destination.index, 0, moved);
    setSections(updated);

    try {
      await planService.reorder(id, updated.map((item) => item.id));
      toast.success("Секциите са пренаредени.");
    } catch (requestError) {
      toast.error(requestError.response?.data?.message || "Неуспешно пренареждане.");
      loadData();
    }
  };

  const handleCreatePoll = async (payload) => {
    try {
      await createPoll(id, payload);
      toast.success("Анкетата е създадена.");
      setIsCreatePollOpen(false);
    } catch (requestError) {
      toast.error(requestError.response?.data?.message || "Неуспешно създаване на анкета.");
    }
  };

  const handleVote = async (pollId, optionIds, customAnswer) => {
    try {
      await votePoll(id, pollId, optionIds, customAnswer);
      toast.success("Гласът е записан.");
    } catch (requestError) {
      toast.error(requestError.response?.data?.message || "Неуспешно гласуване.");
    }
  };

  const handleWithdrawVote = async (pollId) => {
    try {
      await withdrawVote(id, pollId);
      toast.success("Гласът е премахнат.");
    } catch (requestError) {
      toast.error(requestError.response?.data?.message || "Грешка при премахване на глас.");
    }
  };

  const handleClosePoll = async (pollId) => {
    try {
      await closePoll(id, pollId);
      toast.success("Анкетата е затворена.");
    } catch (requestError) {
      toast.error(requestError.response?.data?.message || "Неуспешно затваряне на анкета.");
    }
  };

  const handleDeletePoll = (pollId) => {
    askConfirm("Изтриване на анкета", "Сигурен ли си, че искаш да изтриеш тази анкета?", async () => {
      try {
        await deletePoll(id, pollId);
        toast.success("Анкетата е изтрита.");
      } catch (requestError) {
        toast.error(requestError.response?.data?.message || "Неуспешно изтриване на анкета.");
      }
    });
  };

  const handleCreateTask = async (payload) => {
    try {
      await createTask(id, payload);
      toast.success("Задачата е създадена.");
      setIsCreateTaskOpen(false);
    } catch (requestError) {
      toast.error(requestError.response?.data?.message || "Неуспешно създаване на задача.");
    }
  };

  const handleTaskStatus = async (taskId, status) => {
    try {
      await updateTaskStatus(id, taskId, status);
      toast.success("Статусът е обновен.");
    } catch (requestError) {
      toast.error(requestError.response?.data?.message || "Неуспешна промяна на статус.");
    }
  };

  const handleDeleteTask = (taskId) => {
    askConfirm("Изтриване на задача", "Сигурен ли си, че искаш да изтриеш тази задача?", async () => {
      try {
        await deleteTask(id, taskId);
        toast.success("Задачата е изтрита.");
      } catch (requestError) {
        toast.error(requestError.response?.data?.message || "Неуспешно изтриване на задача.");
      }
    });
  };

  const handleCoverClick = () => {
    if (!isOrganizer) return;
    coverFileRef.current?.click();
  };

  const handleCoverUpload = useCallback(async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Моля, изберете изображение.");
      return;
    }
    setCoverUploading(true);
    try {
      const result = await eventService.uploadCover(id, file);
      setEvent((prev) => ({ ...prev, coverImage: result.imageUrl }));
      toast.success("Корицата е обновена.");
    } catch (err) {
      toast.error(err.response?.data?.message || "Грешка при качване на корица.");
    } finally {
      setCoverUploading(false);
      e.target.value = "";
    }
  }, [id]);

  const handleRemoveCover = async () => {
    askConfirm("Премахване на корица", "Сигурен ли си, че искаш да премахнеш корицата?", async () => {
      try {
        const result = await eventService.updateCover(id, null);
        setEvent((prev) => ({ ...prev, coverImage: null }));
        toast.success("Корицата е премахната.");
      } catch (err) {
        toast.error(err.response?.data?.message || "Грешка при премахване на корица.");
      }
    });
  };

  return (
    <PageWrapper>
      {isEventsLoading ? (
        <div className="space-y-4">
          <div className="h-24 animate-pulse rounded-xl bg-surface-alt" />
          <div className="h-12 animate-pulse rounded-xl bg-surface-alt" />
        </div>
      ) : null}
      {error ? <p className="rounded-lg bg-red-500/10 p-3 text-red-300">{error}</p> : null}

      {!error && event ? (
        <section className="space-y-4 md:space-y-6">
          <header className="relative overflow-hidden rounded-xl border border-border bg-surface">
            {event.coverImage ? (
              <div className="relative h-48 w-full md:h-64 group">
                <img src={event.coverImage} alt="Корица" className="h-full w-full object-cover" />
                {isOrganizer && (
                  <div className="absolute inset-0 flex items-center justify-center gap-3 bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
                    <button
                      type="button"
                      onClick={handleCoverClick}
                      disabled={coverUploading}
                      className="rounded-full bg-white/20 p-2 text-white backdrop-blur-sm transition-colors hover:bg-white/30 disabled:cursor-not-allowed"
                      title="Смени корица"
                    >
                      {coverUploading ? (
                        <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24" fill="none">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                      ) : (
                        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={handleRemoveCover}
                      disabled={coverUploading}
                      className="rounded-full bg-white/20 p-2 text-white backdrop-blur-sm transition-colors hover:bg-red-500/50 disabled:cursor-not-allowed"
                      title="Премахни корица"
                    >
                      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex h-48 items-center justify-center bg-surface-alt md:h-64">
                {isOrganizer ? (
                  <button
                    type="button"
                    onClick={handleCoverClick}
                    disabled={coverUploading}
                    className="flex flex-col items-center gap-2 text-text-secondary transition-colors hover:text-primary disabled:cursor-not-allowed"
                  >
                    <svg className="h-10 w-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span className="text-sm">Добави корица</span>
                  </button>
                ) : (
                  <span className="text-sm text-text-secondary">Няма корица</span>
                )}
              </div>
            )}
            <input
              ref={coverFileRef}
              type="file"
              accept="image/*"
              onChange={handleCoverUpload}
              className="hidden"
            />
            <div className="p-4 md:p-5">
              <h1 className="text-xl font-semibold md:text-2xl">{event.title}</h1>
              <p className="mt-2 text-sm text-text-secondary md:text-base">{event.description || "Няма добавено описание."}</p>
            </div>
          </header>

          <nav className="grid grid-cols-2 gap-2 md:flex">
            {tabs.map((tab) => (
              <button key={tab.id} className={`rounded-lg px-3 py-2 text-sm font-semibold ${activeTab === tab.id ? "bg-primary" : "border border-border"}`} onClick={() => setActiveTab(tab.id)} type="button">
                {tab.label}
              </button>
            ))}
          </nav>

          {activeTab === "plan" ? (
            <section className="space-y-4 rounded-xl border border-border bg-surface p-4 md:p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-semibold md:text-xl">План</h2>
                {isOrganizer ? <AddSectionButton onAdd={addSection} isLoading={isMutatingSection} /> : null}
              </div>

              {sections.length === 0 ? (
                <p className="text-text-secondary">Все още няма секции в плана. Добави първата секция.</p>
              ) : (
                <DragDropContext onDragEnd={onDragEnd}>
                  <Droppable droppableId="sections-droppable">
                    {(provided) => (
                      <div className="space-y-3" ref={provided.innerRef} {...provided.droppableProps}>
                        {sections.map((section, index) => (
                          <Draggable key={section.id} draggableId={section.id} index={index} isDragDisabled={!isOrganizer}>
                            {(dragProvided) => (
                              <div ref={dragProvided.innerRef} {...dragProvided.draggableProps} {...dragProvided.dragHandleProps}>
                                <PlanSection
                                  eventId={id}
                                  section={section}
                                  images={images}
                                  canEdit={isOrganizer}
                                  relatedPolls={pollsBySection.get(section.id) || []}
                                  relatedTasks={tasksBySection.get(section.id) || []}
                                  onSave={saveSection}
                                  onDelete={(sectionId) =>
                                    askConfirm("Изтриване на секция", "Сигурен ли си, че искаш да изтриеш секцията?", () => removeSection(sectionId))
                                  }
                                  onUploadImage={uploadSectionImage}
                                  onDeleteImage={(imageId) =>
                                    askConfirm("Изтриване на снимка", "Сигурен ли си, че искаш да изтриеш снимката?", () => removeImage(imageId))
                                  }
                                />
                              </div>
                            )}
                          </Draggable>
                        ))}
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                </DragDropContext>
              )}
            </section>
          ) : null}

          {activeTab === "polls" ? (
            <section className="space-y-4 rounded-xl border border-border bg-surface p-4 md:p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-semibold md:text-xl">Гласувания</h2>
                {isOrganizer ? <button className="rounded-lg bg-primary px-4 py-2 font-semibold" onClick={() => setIsCreatePollOpen(true)} type="button">+ Нова анкета</button> : null}
              </div>

              {isPollsLoading ? <p className="text-text-secondary">Зарежда се...</p> : null}
              {pollsError ? <p className="rounded-lg bg-red-500/10 p-3 text-red-300">{pollsError}</p> : null}
              {!isPollsLoading && !pollsError && polls.length === 0 ? <p className="text-text-secondary">Все още няма анкети за тази среща.</p> : null}

              <div className="space-y-5">
                {sections.map((section) => {
                  const scopedPolls = pollsBySection.get(section.id) || [];
                  if (!scopedPolls.length) return null;
                  return (
                    <div key={`poll-group-${section.id}`} className="space-y-2">
                      <h3 className="text-sm font-semibold text-text-secondary">Секция: {section.title}</h3>
                      <div className="space-y-3">
                        {scopedPolls.map((poll) => (
                          <PollCard key={poll.id} poll={poll} isOrganizer={isOrganizer} onVote={handleVote} onWithdrawVote={handleWithdrawVote} onClose={handleClosePoll} onDelete={handleDeletePoll} />
                        ))}
                      </div>
                    </div>
                  );
                })}

                {(pollsBySection.get("general") || []).length > 0 ? (
                  <div className="space-y-2">
                    <h3 className="text-sm font-semibold text-text-secondary">Общи анкети</h3>
                    <div className="space-y-3">
                      {(pollsBySection.get("general") || []).map((poll) => (
                        <PollCard key={poll.id} poll={poll} isOrganizer={isOrganizer} onVote={handleVote} onWithdrawVote={handleWithdrawVote} onClose={handleClosePoll} onDelete={handleDeletePoll} />
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            </section>
          ) : null}

          {activeTab === "tasks" ? (
            <section className="space-y-4 rounded-xl border border-border bg-surface p-4 md:p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-semibold md:text-xl">Задачи</h2>
                {isOrganizer ? <button className="rounded-lg bg-primary px-4 py-2 font-semibold" onClick={() => setIsCreateTaskOpen(true)} type="button">+ Нова задача</button> : null}
              </div>

              <div className="flex flex-wrap gap-2">
                {[{ id: "all", label: "Всички" }, { id: "pending", label: "Чакащи" }, { id: "in_progress", label: "В процес" }, { id: "done", label: "Готови" }].map((filter) => (
                  <button key={filter.id} className={`rounded-lg px-3 py-1 text-sm ${taskFilter === filter.id ? "bg-primary" : "border border-border"}`} onClick={() => setTaskFilter(filter.id)} type="button">
                    {filter.label}
                  </button>
                ))}
              </div>

              {isTasksLoading ? <p className="text-text-secondary">Зарежда се...</p> : null}
              {tasksError ? <p className="rounded-lg bg-red-500/10 p-3 text-red-300">{tasksError}</p> : null}

              {sections.map((section) => {
                const scopedTasks = visibleTasks.filter((task) => task.sectionId === section.id);
                if (!scopedTasks.length) return null;
                return (
                  <div key={`task-group-${section.id}`} className="space-y-2">
                    <h3 className="text-sm font-semibold text-text-secondary">Секция: {section.title}</h3>
                    <TaskList tasks={scopedTasks} canManage={isOrganizer} currentUserId={user?.id} onToggleStatus={handleTaskStatus} onDelete={handleDeleteTask} />
                  </div>
                );
              })}

              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-text-secondary">Общи задачи</h3>
                <TaskList tasks={visibleTasks.filter((task) => !task.sectionId)} canManage={isOrganizer} currentUserId={user?.id} onToggleStatus={handleTaskStatus} onDelete={handleDeleteTask} />
              </div>
            </section>
          ) : null}

          {activeTab === "participants" ? (
            <section className="rounded-xl border border-border bg-surface p-4 md:p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-semibold md:text-xl">Участници</h2>
                {isOrganizer ? <button className="rounded-lg bg-primary px-4 py-2 font-semibold" onClick={() => setIsInviteOpen(true)} type="button">+ Покани</button> : null}
              </div>
              <ParticipantsList participants={participants} />
            </section>
          ) : null}
        </section>
      ) : null}

      <InviteModal isOpen={isInviteOpen} onClose={() => setIsInviteOpen(false)} onSubmit={handleInvite} isLoading={isInviting} inviteUrl={inviteUrl} error={inviteError} />
      <CreatePollModal isOpen={isCreatePollOpen} onClose={() => setIsCreatePollOpen(false)} onSubmit={handleCreatePoll} sections={sections} isLoading={false} />
      <CreateTaskModal isOpen={isCreateTaskOpen} onClose={() => setIsCreateTaskOpen(false)} onSubmit={handleCreateTask} participants={participants} sections={sections} />

      <Modal
        isOpen={confirmState.isOpen}
        title={confirmState.title}
        onClose={() => setConfirmState({ isOpen: false, title: "", message: "", action: null })}
        actions={
          <button
            className="rounded-lg bg-red-500 px-4 py-2 text-white"
            onClick={async () => {
              if (confirmState.action) await confirmState.action();
              setConfirmState({ isOpen: false, title: "", message: "", action: null });
            }}
            type="button"
          >
            Потвърди
          </button>
        }
      >
        <p className="text-text-secondary">{confirmState.message}</p>
      </Modal>
    </PageWrapper>
  );
}
