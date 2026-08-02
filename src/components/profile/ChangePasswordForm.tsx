"use client";

// CHANGE PASSWORD form (views/auth/change-password.html + ChangePasswordController).

import { useState } from "react";
import { changePassword } from "@/lib/actions/profile";
import { trs } from "@/lib/i18n";
import { T } from "@/lib/i18n/T";
import { FormStatus, Validation } from "@/components/forms/FormBits";

export function ChangePasswordForm() {
  const [current, setCurrent] = useState("");
  const [password1, setPassword1] = useState("");
  const [password2, setPassword2] = useState("");
  const [focused, setFocused] = useState<string | null>(null);
  const [dirty, setDirty] = useState<Record<string, boolean>>({});
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  const lengthOk = password1.length >= 6 && password1.length <= 32;
  const matchOk = password2 === password1 && password2.length > 0;
  const invalid = current.length === 0 || !lengthOk || !matchOk;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (invalid) return;
    setStatus("");
    setError("");
    void changePassword(current, password1).then((result) => {
      if (!result.ok) {
        setError(result.message);
        return;
      }
      setStatus(trs("FR_PASSWORD_CHANGED"));
    });
  };

  const field = (
    id: string,
    labelKey: string,
    value: string,
    setValue: (v: string) => void,
    validation: React.ReactNode,
  ) => (
    <tr>
      <td>
        <label htmlFor={id}>
          <T k={labelKey} />
        </label>
      </td>
      <td>
        <input
          type="password"
          id={id}
          name={id}
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setDirty((d) => ({ ...d, [id]: true }));
          }}
          onFocus={() => setFocused(id)}
          onBlur={() => setFocused(null)}
          autoComplete="off"
        />
        {focused === id && dirty[id] ? validation : null}
      </td>
    </tr>
  );

  return (
    <form className="float" name="password_form" onSubmit={submit} noValidate>
      <h1 className="form-title">
        <i className="icon-https"></i>
        <T k="FR_PASSWORD_CHANGE" filter="uppercase" />
      </h1>
      <FormStatus html={error} />
      <div className="status info" dangerouslySetInnerHTML={{ __html: status }} />
      <table className="form-table">
        <tbody>
          {field(
            "currentPassword",
            "FR_CURRENT_PASSWORD",
            current,
            setCurrent,
            <Validation show={current.length === 0}>
              <T k="FR_PASSWORD_MUST_BE_FILLED" />
            </Validation>,
          )}
          {field(
            "password1",
            "FR_NEW_PASSWORD",
            password1,
            setPassword1,
            <Validation show={!lengthOk}>
              {password1.length === 0 ? (
                <T k="FR_PASSWORD_MUST_BE_FILLED" />
              ) : (
                <T k="VALIDATOR_PASSWORD_LENGTH" args={[6, 32]} />
              )}
            </Validation>,
          )}
          {field(
            "password2",
            "FR_NEW_PASSWORD_AGAIN",
            password2,
            setPassword2,
            <Validation show={!matchOk}>
              <T k="FR_PASSWORD_MISMATCH" />
            </Validation>,
          )}
        </tbody>
      </table>
      <input disabled={invalid} type="submit" value={trs("FR_CHANGE")} style={{ float: "right" }} />
      <a
        href="/recover"
        style={{ float: "left" }}
        dangerouslySetInnerHTML={{ __html: trs("FR_I_FORGOT_MY_PASSWORD") }}
      />
    </form>
  );
}
