"use client";

// PROFILE OVERVIEW (views/auth/profile.html): three label/value tables fed by
// the account context + the reference collection.

import { humanTime, mediumDate } from "@/lib/format/filters";
import { trs } from "@/lib/i18n";
import { T } from "@/lib/i18n/T";
import { useAccount } from "@/components/shell/AccountProvider";

type CountryRow = Record<string, unknown>;
type PlanData = { plan_name?: string; streams_max?: number; time_max?: number } | null;

export function ProfileOverview({ countries }: { countries: CountryRow[] }) {
  const account = useAccount();
  const user = account.user;
  if (!user) return null;

  const planData = (user.plan_data ?? null) as PlanData;
  // Legacy quirk: index-based lookup countries[country_id - 1].
  const countryName =
    user.country_id !== null && user.country_id !== undefined
      ? String(countries[Number(user.country_id) - 1]?.country_name ?? "")
      : "Unspecified";

  return (
    <>
      <h1>
        <i className="icon-account-child"></i>
        <T k="FR_PROFILE_TITLE" filter="uppercase" />
      </h1>
      <div className="profile-info">
        <h2>
          <T k="FR_PROFILE_USER_INFO" filter="uppercase" />
        </h2>
        <table className="basic-info">
          <tbody>
            <tr>
              <td>
                <T k="FR_USER_NAME" />
              </td>
              <td>{user.name}</td>
            </tr>
            <tr>
              <td>
                <T k="FR_USER_LOGIN" />
              </td>
              <td>{user.login}</td>
            </tr>
            <tr>
              <td>
                <T k="FR_USER_COUNTRY" />
              </td>
              <td>{countryName}</td>
            </tr>
            <tr>
              <td>
                <T k="FR_USER_INFORMATION" />
              </td>
              <td>{user.info}</td>
            </tr>
          </tbody>
        </table>
        <h2>
          <T k="FR_PROFILE_MEDIA_INFO" filter="uppercase" />
        </h2>
        <table className="basic-info">
          <tbody>
            <tr>
              <td>
                <T k="FR_PROFILE_TOTAL_TRACKS" />
              </td>
              <td>{user.tracks_count}</td>
            </tr>
            <tr>
              <td>
                <T k="FR_PROFILE_TOTAL_CHANNELS" />
              </td>
              <td>
                {user.streams_count}
                {planData?.streams_max ? <span> of {planData.streams_max}</span> : null}
              </td>
            </tr>
            <tr>
              <td>
                <T k="FR_PROFILE_TRACKS_DURATION" />
              </td>
              <td>{humanTime(user.tracks_duration ?? 0)}</td>
            </tr>
          </tbody>
        </table>
        <h2>
          <T k="FR_PROFILE_ACCOUNT_INFO" filter="uppercase" />
        </h2>
        <table className="basic-info">
          <tbody>
            <tr>
              <td>
                <T k="FR_PROFILE_ACCOUNT_PLAN" />
              </td>
              <td>
                {planData?.plan_name}
                <small style={{ paddingLeft: 4 }}>
                  <a
                    href="/profile/plan"
                    dangerouslySetInnerHTML={{ __html: trs("FR_CHANGE") }}
                  />
                </small>
              </td>
            </tr>
            <tr>
              <td>
                <T k="FR_PROFILE_ACCOUNT_EXPIRE" />
              </td>
              <td>
                {user.plan_expires ? (
                  <span>{mediumDate(user.plan_expires * 1000)}</span>
                ) : (
                  <span dangerouslySetInnerHTML={{ __html: trs("FR_NEVER") }} />
                )}
              </td>
            </tr>
            <tr>
              <td>
                <T k="FR_PROFILE_ACCOUNT_TILE_LEFT" />
              </td>
              <td>{humanTime((planData?.time_max ?? 0) - (user.tracks_duration ?? 0))}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </>
  );
}
