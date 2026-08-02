"use client";

// Avatar block on the edit-profile page (UserAvatarController): hidden file
// input (jpeg/png), upload via POST /api/v2/avatar, then refresh the session.

import { useRef } from "react";
import { uploadAvatar } from "@/lib/actions/profile";
import { T } from "@/lib/i18n/T";
import { toast } from "@/lib/toast/toast";
import { useAccount } from "@/components/shell/AccountProvider";
import { FadeInImg } from "@/components/ui/Cover";

export function AvatarChanger() {
  const account = useAccount();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const avatarUrl = account.user?.avatar_url ?? null;

  const onFile = (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    void uploadAvatar(fd).then((result) => {
      if (!result.ok) {
        toast.message(result.message);
        return;
      }
      account.refreshSelf();
    });
  };

  return (
    <div className="avatar-changer">
      <div className="cover" onClick={() => inputRef.current?.click()}>
        {avatarUrl ? <FadeInImg src={`${avatarUrl}?size=96`} /> : null}
      </div>
      <div className="button" onClick={() => inputRef.current?.click()}>
        <T k="FR_PROMO_ARTWORK_CHANGE" />
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png"
        style={{ display: "none" }}
        onChange={(e) => onFile(e.target.files)}
      />
    </div>
  );
}
