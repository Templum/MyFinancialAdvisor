import { useSignal } from "@preact/signals";
import { Button } from "../components/Button.tsx";

interface Props {
  isin: string;
  initialName: string;
}

export default function AssetNameEditor({ isin, initialName }: Props) {
  const isEditing = useSignal(false);
  const name = useSignal(initialName);
  const loading = useSignal(false);

  const save = async () => {
    loading.value = true;
    try {
      const res = await fetch(`/api/asset/${isin}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.value }),
      });
      if (res.ok) {
        isEditing.value = false;
        globalThis.location?.reload();
      } else {
        alert("Failed to update name");
      }
    } catch (e) {
      console.error(e);
      alert("An error occurred");
    } finally {
      loading.value = false;
    }
  };

  if (isEditing.value) {
    return (
      <div class="flex items-center gap-2 mb-6">
        <input
          type="text"
          value={name.value}
          onInput={(e) => name.value = (e.target as HTMLInputElement).value}
          class="form-input"
        />
        <Button onClick={save} disabled={loading.value}>Save</Button>
        <Button variant="secondary" onClick={() => isEditing.value = false}>Cancel</Button>
      </div>
    );
  }

  return (
    <h2 class="text-2xl font-bold mb-6 flex items-center gap-2">
      {initialName}{" "}
      <span class="text-secondary text-base font-medium">({isin})</span>
      <button 
        onClick={() => isEditing.value = true} 
        class="text-sm text-secondary hover:text-primary transition-colors cursor-pointer ml-2 bg-transparent border-none"
        title="Edit Name"
      >
        ✎
      </button>
    </h2>
  );
}
