import { playlist } from "@/content/playlist";
import { Button } from "@/features/shared/components/Button";

import type { IConvertButtonProps } from "./ConvertButton.type";

export function ConvertButton({ rawLink }: IConvertButtonProps) {
  return (
    <form method="get" action="/">
      <input type="hidden" name="playlist" value={rawLink} />
      <input type="hidden" name="convert" value="1" />
      <Button type="submit">{playlist.convert.button}</Button>
    </form>
  );
}
