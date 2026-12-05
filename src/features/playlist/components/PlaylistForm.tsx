import { playlist } from "@/content/playlist";
import { Button } from "@/features/shared/components/Button";
import { TextField } from "@/features/shared/components/TextField";

import { playlistForm } from "./PlaylistForm.style";
import type { IPlaylistFormProps } from "./PlaylistForm.type";

export function PlaylistForm({ defaultValue, error }: IPlaylistFormProps) {
  return (
    <form method="get" action="/" className={playlistForm.base}>
      <TextField
        name="playlist"
        label={playlist.form.label}
        placeholder={playlist.form.placeholder}
        defaultValue={defaultValue}
        error={error}
        className={playlistForm.field}
      />
      <Button type="submit" className={playlistForm.submit}>
        {playlist.form.submit}
      </Button>
    </form>
  );
}
