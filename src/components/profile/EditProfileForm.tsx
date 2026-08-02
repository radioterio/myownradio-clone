"use client";

// EDIT PROFILE form (views/auth/editprofile.html + ProfileController): name,
// country, permalink (availability check + charset pattern), info textarea.
// Success → green info status FR_PROFILE_UPDATED; failure → error status.

import { useEffect, useState } from "react";
import { updateProfile } from "@/lib/actions/profile";
import { checkField } from "@/lib/actions/checks";
import { useAccount } from "@/components/shell/AccountProvider";
import { FormStatus, Validation } from "@/components/forms/FormBits";
import { AvatarChanger } from "./AvatarChanger";

const PERMALINK_PATTERN = /^[a-z0-9\-]*$/;

type CountryRow = Record<string, unknown>;

export function EditProfileForm({ countries }: { countries: CountryRow[] }) {
  const account = useAccount();
  const [name, setName] = useState("");
  const [countryId, setCountryId] = useState("");
  const [permalink, setPermalink] = useState("");
  const [info, setInfo] = useState("");
  const [dirty, setDirty] = useState<Record<string, boolean>>({});
  const [available, setAvailable] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  // Legacy watches account.user into the form model.
  useEffect(() => {
    const user = account.user;
    if (!user) return;
    setName(user.name ?? "");
    setCountryId(user.country_id !== null && user.country_id !== undefined ? String(user.country_id) : "");
    setPermalink(user.permalink ?? "");
    setInfo(user.info ?? "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [account.user?.uid]);

  const nameOk = name.length <= 32;
  const patternOk = PERMALINK_PATTERN.test(permalink);
  const invalid = !nameOk || !patternOk || !available;

  const onPermalinkChange = (value: string) => {
    setPermalink(value);
    setDirty((d) => ({ ...d, permalink: true }));
    if (PERMALINK_PATTERN.test(value) && value.length > 0) {
      void checkField("userPermalink", value).then(setAvailable);
    } else {
      setAvailable(true);
    }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (invalid) return;
    setStatus("");
    setError("");
    void updateProfile({
      name,
      info,
      permalink: permalink || null,
      country_id: countryId ? Number(countryId) : null,
    }).then((result) => {
      if (!result.ok) {
        setError(result.message);
        return;
      }
      setStatus("Profile successfully updated");
      account.refreshSelf();
    });
  };

  return (
    <>
      <AvatarChanger />
      <form className="float" name="profile_form" onSubmit={submit} noValidate>
        <h1 className="form-title">
          <i className="icon-mode-edit"></i>{" "}
          EDIT PROFILE
        </h1>
        <FormStatus html={error} />
        <div className="status info" dangerouslySetInnerHTML={{ __html: status }} />
        <table className="form-table">
          <tbody>
            <tr>
              <td>
                <label htmlFor="name">
                  Your name:
                </label>
              </td>
              <td>
                <input
                  type="text"
                  name="name"
                  id="name"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setDirty((d) => ({ ...d, name: true }));
                  }}
                  autoComplete="off"
                />
                {dirty.name ? (
                  <Validation show={!nameOk}>
                    User name can not be longer than 32 chars
                  </Validation>
                ) : null}
              </td>
            </tr>
            <tr>
              <td>
                <label htmlFor="country_id">
                  Country:
                </label>
              </td>
              <td>
                <select
                  name="country_id"
                  value={countryId}
                  onChange={(e) => setCountryId(e.target.value)}
                >
                  <option value="">Unspecified</option>
                  {countries.map((c) => (
                    <option key={String(c.country_id)} value={String(c.country_id)}>
                      {String(c.country_name ?? "")}
                    </option>
                  ))}
                </select>
                <div className="padding"></div>
              </td>
            </tr>
            <tr>
              <td>
                <label htmlFor="permalink">
                  Permalink:
                </label>
              </td>
              <td>
                <label htmlFor="permalink" className="permalink-prefix">
                  http://radioter.io/users/
                </label>
                <input
                  type="text"
                  className="user-permalink"
                  name="permalink"
                  id="permalink"
                  value={permalink}
                  onChange={(e) => onPermalinkChange(e.target.value)}
                  autoComplete="off"
                />
                {dirty.permalink ? (
                  <>
                    <Validation show={!patternOk}>
                      Permalink must contain only [a-z, 0-9 or "-"] chars
                    </Validation>
                    <Validation show={patternOk && !available}>
                      This permalink is not available
                    </Validation>
                  </>
                ) : null}
              </td>
            </tr>
            <tr>
              <td colSpan={2}>
                <label htmlFor="info">Information:</label>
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
          value={"Update"}
          style={{ float: "right" }}
        />
      </form>
    </>
  );
}
