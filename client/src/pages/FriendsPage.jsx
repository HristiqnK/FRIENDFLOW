import { useEffect, useState } from "react";
import PageWrapper from "../components/layout/PageWrapper";
import Avatar from "../components/ui/Avatar";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import Card from "../components/ui/Card";
import useFriends from "../hooks/useFriends";

export default function FriendsPage() {
  const { friends, isLoading, error, searchResult, loadFriends, addFriend, removeFriend, searchUser } = useFriends();
  const [searchEmail, setSearchEmail] = useState("");
  const [searchSubmitted, setSearchSubmitted] = useState(false);

  useEffect(() => {
    loadFriends();
  }, [loadFriends]);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchEmail.trim()) return;
    setSearchSubmitted(true);
    try {
      await searchUser(searchEmail.trim());
    } catch {
    }
  };

  const handleAddFriend = async () => {
    if (!searchResult) return;
    await addFriend(searchResult.id);
    setSearchResult(null);
    setSearchSubmitted(false);
    setSearchEmail("");
  };

  const handleRemoveFriend = async (userId) => {
    await removeFriend(userId);
  };

  const isAlreadyFriend = searchResult && friends.some((f) => f.id === searchResult?.id);

  return (
    <PageWrapper>
      <div className="mx-auto max-w-2xl">
        <h1 className="mb-6 text-2xl font-bold">Приятели</h1>

        <Card className="mb-6">
          <h2 className="mb-3 text-lg font-semibold">Добави приятел</h2>
          <form onSubmit={handleSearch} className="flex gap-2">
            <Input
              type="email"
              placeholder="Имейл на потребител..."
              value={searchEmail}
              onChange={(e) => setSearchEmail(e.target.value)}
              className="flex-1"
            />
            <Button type="submit" variant="primary" loading={isLoading}>
              Търси
            </Button>
          </form>

          {searchSubmitted && searchResult && !isAlreadyFriend && (
            <div className="mt-4 flex items-center gap-3 rounded-lg border border-border bg-surface-alt p-3">
              <Avatar src={searchResult.avatarUrl} name={searchResult.name} size="md" />
              <div className="flex-1">
                <p className="font-medium">{searchResult.name}</p>
                <p className="text-sm text-text-secondary">{searchResult.email}</p>
              </div>
              <Button onClick={handleAddFriend} variant="primary" size="sm">
                Добави
              </Button>
            </div>
          )}

          {searchSubmitted && searchResult && isAlreadyFriend && (
            <div className="mt-4 rounded-lg border border-border bg-surface-alt p-3 text-center text-sm text-text-secondary">
              Този потребител вече е в списъка с приятели.
            </div>
          )}

          {searchSubmitted && !searchResult && !error && (
            <div className="mt-4 rounded-lg border border-border bg-surface-alt p-3 text-center text-sm text-text-secondary">
              Потребителят не е намерен.
            </div>
          )}
        </Card>

        {error && (
          <div className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-center text-red-400">
            {error}
          </div>
        )}

        <Card>
          <h2 className="mb-3 text-lg font-semibold">
            Списък с приятели ({friends.length})
          </h2>

          {isLoading && friends.length === 0 ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-3 animate-pulse">
                  <div className="h-10 w-10 rounded-full bg-surface-alt" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-24 rounded bg-surface-alt" />
                    <div className="h-3 w-36 rounded bg-surface-alt" />
                  </div>
                </div>
              ))}
            </div>
          ) : friends.length === 0 ? (
            <p className="text-center text-text-secondary">
              Все още нямаш добавени приятели.
            </p>
          ) : (
            <div className="divide-y divide-border">
              {friends.map((friend) => (
                <div key={friend.id} className="flex items-center gap-3 py-3">
                  <Avatar src={friend.avatarUrl} name={friend.name} size="md" />
                  <div className="flex-1">
                    <p className="font-medium">{friend.name}</p>
                    <p className="text-sm text-text-secondary">{friend.email}</p>
                  </div>
                  <Button
                    onClick={() => handleRemoveFriend(friend.id)}
                    variant="ghost"
                    size="sm"
                    className="text-red-400 hover:bg-red-400/10 hover:text-red-300"
                  >
                    Премахни
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </PageWrapper>
  );
}
