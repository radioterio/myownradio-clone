"use client";

// Shared new/edit radio-station form (views/auth/new-stream.html +
// edit-stream.html; NewStreamController / StreamEditorController). Name (min 3),
// hashtags, category, access, permalink (charset + availability check), info.

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { changeCover, createStream, modifyStream, removeCover } from "@/lib/actions/stream";
import { checkField } from "@/lib/actions/checks";
import { channelArtwork } from "@/lib/format/filters";
import { trs } from "@/lib/i18n";
import { T } from "@/lib/i18n/T";
import type { StreamDetail } from "@/lib/schemas/stream";
import { FormStatus } from "@/components/forms/FormBits";
import { useAccount } from "@/components/shell/AccountProvider";
import { FadeInImg } from "@/components/ui/Cover";
import { HashtagInput } from "@/components/ui/HashtagInput";

const PERMALINK_PATTERN = /^[a-z0-9\-]*$/;
type Row = Record<string, unknown>;

export function StreamForm({
  mode,
  initial,
  categories,
  accessList,
}: {
  mode: "create" | "edit";
  initial?: StreamDetail;
  categories: Row[];
  accessList: Row[];
}) {
  const router = useRouter();
  const account = useAccount();

  const [name, setName] = useState(initial?.name ?? "");
  const [hashtags, setHashtags] = useState(initial?.hashtags ?? "");
  const [category, setCategory] = useState<string>(
    initial?.category != null ? String(initial.category) : "16",
  );
  const [access, setAccess] = useState(initial?.access ?? "PUBLIC");
  const [permalink, setPermalink] = useState(initial?.permalink ?? "");
  const [info, setInfo] = useState(initial?.info ?? "");
  const [permalinkDirty, setPermalinkDirty] = useState(false);
  const [available, setAvailable] = useState(true);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  // create: deferred cover File + FileReader preview; edit: live cover ops.
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [coverUrl, setCoverUrl] = useState<string | null>(
    initial?.cover ? `${channelArtwork(initial.cover)}?size=96` : null,
  );
  const coverInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!coverFile) return;
    const reader = new FileReader();
    reader.onload = (e) => setPreview(String(e.target?.result ?? ""));
    reader.readAsDataURL(coverFile);
  }, [coverFile]);

  const nameOk = name.length >= 3;
  const patternOk = PERMALINK_PATTERN.test(permalink);
  const invalid = !nameOk || !patternOk || !available;

  const onPermalinkChange = (value: string) => {
    setPermalink(value);
    setPermalinkDirty(true);
    if (PERMALINK_PATTERN.test(value) && value.length > 0) {
      // streamPermalink check takes the current stream id as context (edit).
      void checkField("streamPermalink", value, initial ? String(initial.sid) : undefined).then(
        setAvailable,
      );
    } else {
      setAvailable(true);
    }
  };

  const onCoverPick = (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    if (mode === "create") {
      setCoverFile(file);
    } else if (initial) {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("stream_id", String(initial.sid));
      void changeCover(fd).then((r) => {
        if (r.ok) account.refreshSelf();
      });
      // Optimistic preview.
      const reader = new FileReader();
      reader.onload = (e) => setCoverUrl(String(e.target?.result ?? ""));
      reader.readAsDataURL(file);
    }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (invalid) return;
    setStatus("");
    setError("");

    if (mode === "create") {
      const fd = new FormData();
      if (coverFile) fd.append("file", coverFile);
      fd.append("name", name);
      fd.append("info", info);
      fd.append("tags", hashtags);
      fd.append("permalink", permalink);
      fd.append("category", category);
      fd.append("access", access);
      void createStream(fd).then((r) => {
        if (!r.ok) {
          setError(r.message);
          return;
        }
        account.refreshSelf();
        router.push("/profile/streams/");
      });
    } else if (initial) {
      void modifyStream({
        stream_id: initial.sid,
        name,
        info,
        tags: hashtags,
        permalink,
        category: category ? Number(category) : null,
        access,
      }).then((r) => {
        if (!r.ok) {
          setError(r.message);
          return;
        }
        account.refreshSelf();
        router.push(`/profile/streams/${initial.sid}`);
      });
    }
  };

  const showPreview = mode === "create" ? preview : coverUrl;

  return (
    <>
      <div className="avatar-changer">
        <div className="cover" onClick={() => coverInputRef.current?.click()}>
          {showPreview ? <FadeInImg src={showPreview} /> : null}
        </div>
        <div className="button" onClick={() => coverInputRef.current?.click()}>
          <T k="FR_PROMO_ARTWORK_CHANGE" />
        </div>
        <input
          ref={coverInputRef}
          type="file"
          accept="image/jpeg,image/png"
          style={{ display: "none" }}
          onChange={(e) => onCoverPick(e.target.files)}
        />
      </div>
      <form className="float" name="stream_form" onSubmit={submit} noValidate>
        <h1>
          <i className="icon-mode-edit"></i>
          <T k={mode === "create" ? "FR_CREATE_STATION" : "FR_EDIT_CHANNEL_INFO"} filter="uppercase" />
        </h1>
        <FormStatus html={error} />
        <div className="status info" dangerouslySetInnerHTML={{ __html: status }} />
        <table className="form-table">
          <tbody>
            <tr>
              <td>
                <label htmlFor="name">
                  <T k="FR_USER_NAME" />
                </label>
              </td>
              <td>
                <input
                  type="text"
                  name="name"
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="off"
                />
                {!nameOk && name.length > 0 ? (
                  <div>
                    <div className="validation">
                      <T k="VALIDATOR_STREAM_NAME_SHORT" />
                    </div>
                  </div>
                ) : null}
              </td>
            </tr>
            <tr>
              <td>
                <T k="FR_HASHTAGS" />
              </td>
              <td>
                {/* Legacy directive hardcodes this placeholder in its template,
                    ignoring the passed FR_HASHTAGS_PLACEHOLDER attribute. */}
                <HashtagInput value={hashtags} onChange={setHashtags} />
              </td>
            </tr>
            <tr>
              <td>
                <label htmlFor="category">
                  <T k="FR_CATEGORY" />
                </label>
              </td>
              <td>
                <select
                  name="category"
                  id="category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {categories.map((c) => (
                    <option key={String(c.category_id)} value={String(c.category_id)}>
                      {String(c.category_name ?? "")}
                    </option>
                  ))}
                </select>
              </td>
            </tr>
            <tr>
              <td>
                <label htmlFor="access">
                  <T k="FR_ACCESS" />
                </label>
              </td>
              <td>
                <select
                  id="access"
                  name="access_id"
                  value={access}
                  onChange={(e) => setAccess(e.target.value)}
                >
                  {accessList.map((a) => (
                    <option key={String(a.access)} value={String(a.access)}>
                      {String(a.description ?? "")}
                    </option>
                  ))}
                </select>
              </td>
            </tr>
            <tr>
              <td>
                <label htmlFor="permalink">
                  <T k="FR_PERMALINK" />
                </label>
              </td>
              <td>
                <label htmlFor="permalink" className="permalink-prefix">
                  http://radioter.io/streams/
                </label>
                <input
                  type="text"
                  className="stream-permalink"
                  name="permalink"
                  id="permalink"
                  value={permalink}
                  onChange={(e) => onPermalinkChange(e.target.value)}
                  autoComplete="off"
                />
                {permalinkDirty ? (
                  <>
                    {!patternOk ? (
                      <div className="validation">
                        <T k="VALIDATOR_PERMALINK_CHARS" />
                      </div>
                    ) : null}
                    {patternOk && !available ? (
                      <div className="validation">
                        <T k="VALIDATOR_PERMALINK_USED" />
                      </div>
                    ) : null}
                  </>
                ) : null}
              </td>
            </tr>
            <tr>
              <td colSpan={2}>
                <label htmlFor="info">
                  <T k="FR_INFORMATION" />
                </label>
                <textarea
                  className="under-label"
                  name="info"
                  id="info"
                  value={info}
                  onChange={(e) => setInfo(e.target.value)}
                ></textarea>
              </td>
            </tr>
          </tbody>
        </table>
        <input
          disabled={invalid}
          type="submit"
          value={trs(mode === "create" ? "FR_CREATE" : "FR_UPDATE")}
          style={{ float: "right" }}
        />
      </form>
    </>
  );
}
