"use client";

// CHANGE PASSWORD form (views/auth/change-password.html + ChangePasswordController).

import { useState } from "react";
import { changePassword } from "@/lib/actions/profile";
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
      setStatus("Password successfully changed");
    });
  };

  const field = (
    id: string,
    label: string,
    value: string,
    setValue: (v: string) => void,
    validation: React.ReactNode,
  ) => (
    <tr>
      <td>
        <label htmlFor={id}>{label}</label>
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
        <i className="icon-https"></i>{" "}
        CHANGE PASSWORD
      </h1>
      <FormStatus html={error} />
      <div className="status info" dangerouslySetInnerHTML={{ __html: status }} />
      <table className="form-table">
        <tbody>
          {field(
            "currentPassword",
            "Current password:",
            current,
            setCurrent,
            <Validation show={current.length === 0}>Password must be filled</Validation>,
          )}
          {field(
            "password1",
            "New password:",
            password1,
            setPassword1,
            <Validation show={!lengthOk}>
              {password1.length === 0
                ? "Password must be filled"
                : "Password length must be between 6 and 32 chars"}
            </Validation>,
          )}
          {field(
            "password2",
            "New password again:",
            password2,
            setPassword2,
            <Validation show={!matchOk}>Entered password must match previous</Validation>,
          )}
        </tbody>
      </table>
      <input disabled={invalid} type="submit" value={"Change"} style={{ float: "right" }} />
      <a
        href="/recover"
        style={{ float: "left" }}
        dangerouslySetInnerHTML={{ __html: "I forgot my current password" }}
      />
    </form>
  );
}
