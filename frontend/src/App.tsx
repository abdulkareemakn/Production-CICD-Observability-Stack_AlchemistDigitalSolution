import { For, Show, createSignal, onSettled } from "solid-js";

import { createItem, deleteItem, getHealth, getItems, type Item } from "./api";

export default function App() {
  const [items, setItems] = createSignal<Item[]>([]);
  const [health, setHealth] = createSignal("checking…");
  const [name, setName] = createSignal("");
  const [description, setDescription] = createSignal("");
  const [error, setError] = createSignal("");
  const [busy, setBusy] = createSignal(false);

  const loadHealth = async () => {
    try {
      const result = await getHealth();
      setHealth(result.status === "ok" ? "online" : result.status);
    } catch {
      setHealth("offline");
    }
  };

  const loadItems = async () => {
    try {
      setItems(await getItems());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load items");
    }
  };

  onSettled(() => {
    void loadHealth();
    void loadItems();
  });

  const handleSubmit = async (event: SubmitEvent) => {
    event.preventDefault();
    const trimmed = name().trim();
    if (!trimmed) return;

    setBusy(true);
    try {
      const created = await createItem({
        name: trimmed,
        description: description().trim() || null,
      });
      setItems((current) => [created, ...current]);
      setName("");
      setDescription("");
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create item");
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteItem(id);
      setItems((current) => current.filter((item) => item.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete item");
    }
  };

  return (
    <main class="shell">
      <header class="header">
        <div>
          <p class="eyebrow">Containerized deployment demo</p>
          <h1>Items</h1>
        </div>
        <button
          type="button"
          class={{
            status: true,
            "status--online": health() === "online",
            "status--offline": health() === "offline",
          }}
          onClick={() => void loadHealth()}
          title="Refresh API health"
        >
          <span class="dot" /> API {health()}
        </button>
      </header>

      <Show when={error()}>
        {(message) => (
          <p class="error" role="alert">
            {message()}
          </p>
        )}
      </Show>

      <section class="card">
        <h2>Add an item</h2>
        <form onSubmit={handleSubmit}>
          <label>
            Name
            <input
              value={name()}
              onInput={(event) => setName(event.currentTarget.value)}
              placeholder="e.g. Deploy pipeline"
              required
            />
          </label>
          <label>
            Description
            <input
              value={description()}
              onInput={(event) => setDescription(event.currentTarget.value)}
              placeholder="Optional details"
            />
          </label>
          <button type="submit" disabled={busy()}>
            {busy() ? "Adding…" : "Add item"}
          </button>
        </form>
      </section>

      <section class="card">
        <div class="section-head">
          <h2>Saved items</h2>
          <button type="button" class="link" onClick={() => void loadItems()}>
            Refresh
          </button>
        </div>

        <Show
          when={items().length > 0}
          fallback={<p class="empty">No items yet. Add one above.</p>}
        >
          <ul class="list">
            <For each={items()}>
              {(item) => (
                <li class="item">
                  <div>
                    <strong>{item.name}</strong>
                    <Show when={item.description}>
                      <p>{item.description}</p>
                    </Show>
                    <time>{new Date(item.created_at).toLocaleString()}</time>
                  </div>
                  <button
                    type="button"
                    class="delete"
                    onClick={() => void handleDelete(item.id)}
                    aria-label={`Delete ${item.name}`}
                  >
                    Delete
                  </button>
                </li>
              )}
            </For>
          </ul>
        </Show>
      </section>
    </main>
  );
}
