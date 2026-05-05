import { useState, useRef } from "react";
import toast from "react-hot-toast";
import PageWrapper from "../components/layout/PageWrapper";
import Avatar from "../components/ui/Avatar";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import Card from "../components/ui/Card";
import useAuth from "../hooks/useAuth";
import useAuthStore from "../store/authStore";
import authService from "../services/authService";

export default function ProfilePage() {
  const { user } = useAuth();
  const setAuth = useAuthStore((s) => s.setAuth);
  const token = useAuthStore((s) => s.token);

  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [saving, setSaving] = useState(false);

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);

  const [avatarUploading, setAvatarUploading] = useState(false);
  const fileRef = useRef(null);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!name.trim() || name.trim().length < 2) {
      toast.error("Името трябва да е поне 2 символа.");
      return;
    }
    setSaving(true);
    try {
      const result = await authService.updateProfile({
        name: name.trim(),
        email: email.trim(),
      });
      setAuth(result.user, token);
      toast.success("Профилът е обновен.");
    } catch (err) {
      toast.error(err.message || "Грешка при запазване.");
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      toast.error("Новата парола трябва да е поне 6 символа.");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Паролите не съвпадат.");
      return;
    }
    setChangingPassword(true);
    try {
      await authService.updateProfile({
        oldPassword,
        password: newPassword,
      });
      toast.success("Паролата е сменена.");
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      toast.error(err.message || "Грешка при смяна на парола.");
    } finally {
      setChangingPassword(false);
    }
  };

  const handleAvatarClick = () => {
    fileRef.current?.click();
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Моля, изберете изображение.");
      return;
    }
    setAvatarUploading(true);
    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const avatarUrl = reader.result;
        const result = await authService.updateProfile({ avatarUrl });
        setAuth(result.user, token);
        toast.success("Аватарът е обновен.");
      };
      reader.readAsDataURL(file);
    } catch (err) {
      toast.error(err.message || "Грешка при качване на аватар.");
    } finally {
      setAvatarUploading(false);
      e.target.value = "";
    }
  };

  return (
    <PageWrapper>
      <div className="mx-auto max-w-2xl">
        <h1 className="mb-6 text-2xl font-bold">Профил</h1>

        <Card className="mb-6">
          <div className="mb-5 flex items-center gap-4">
            <button type="button" onClick={handleAvatarClick} className="relative group">
              <Avatar src={user?.avatarUrl} name={user?.name} size="xl" ring />
              <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              {avatarUploading && (
                <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/60">
                  <svg className="h-6 w-6 animate-spin text-white" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                </div>
              )}
            </button>
            <div>
              <p className="font-semibold">{user?.name}</p>
              <p className="text-sm text-text-secondary">{user?.email}</p>
            </div>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={handleAvatarUpload}
            className="hidden"
          />

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <Input
              label="Име"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Въведи име"
            />
            <Input
              label="Имейл"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Въведи имейл"
            />
            <Button type="submit" variant="primary" loading={saving} fullWidth>
              Запази промените
            </Button>
          </form>
        </Card>

        <Card>
          <h2 className="mb-4 text-lg font-semibold">Смяна на парола</h2>
          <form onSubmit={handleChangePassword} className="space-y-4">
            <Input
              label="Стара парола"
              type="password"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              placeholder="Въведи стара парола"
            />
            <Input
              label="Нова парола"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Въведи нова парола"
            />
            <Input
              label="Потвърди парола"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Повтори новата парола"
            />
            <Button type="submit" variant="primary" loading={changingPassword} fullWidth>
              Смени парола
            </Button>
          </form>
        </Card>
      </div>
    </PageWrapper>
  );
}
