import type { Metadata } from "next";
import Link from "next/link";
import { Prose } from "@/components/prose";

export const metadata: Metadata = {
  title: "Dashboard permissions",
  description:
    "Who can see, edit and delete Lizard dashboards: private, team and public visibility, team roles, connection access and ownership."
};

export default function DashboardPermissionsPage() {
  return (
    <Prose>
      <h1>Dashboard permissions</h1>
      <p>
        Access in Lizard is by team. Each member has a role on each of their teams: <strong>reader</strong>, <strong>editor</strong> or{" "}
        <strong>manager</strong>. Admins are the members of the built-in <code>admin</code> team and can do everything. A dashboard’s
        visibility decides who else can see and change it.
      </p>

      <h2>Visibility</h2>
      <p>Every dashboard is Private, Team or Public, chosen when it is created and changeable in its settings.</p>
      <table>
        <thead>
          <tr>
            <th>Visibility</th>
            <th>Who sees it</th>
            <th>Who can edit it</th>
            <th>Who can delete it or change who sees it</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Private</td>
            <td>The owner and admins</td>
            <td>The owner and admins</td>
            <td>The owner and admins</td>
          </tr>
          <tr>
            <td>Team (default)</td>
            <td>Members of its teams, any role, plus the owner and admins</td>
            <td>The owner, admins, and editors or managers of any of its teams</td>
            <td>The owner, admins, and managers of any of its teams</td>
          </tr>
          <tr>
            <td>Public</td>
            <td>Everyone signed in</td>
            <td>The owner and admins</td>
            <td>The owner and admins</td>
          </tr>
        </tbody>
      </table>

      <h2>Creating and sharing</h2>
      <ul>
        <li>
          Creating a dashboard needs the <strong>editor</strong> role on at least one team.
        </li>
        <li>A new dashboard is shared with all of its creator’s teams.</li>
        <li>You can share a dashboard only with teams you belong to; admins can choose any team.</li>
      </ul>

      <h2>Panels and connection access</h2>
      <p>
        Panels run on the server from their saved query. Everyone who can see a dashboard sees every panel, even panels that read
        connections they can’t open themselves; the browser only sends which panels to run and the current filter values. Choose a
        dashboard’s visibility with that in mind.
      </p>
      <ul>
        <li>
          Changing a panel’s query, deleting it or restoring it needs read access to every connection it uses. People without that access
          don’t see the panel’s edit or copy actions.
        </li>
        <li>Duplicating a dashboard copies only the panels you can read.</li>
        <li>Replacing a dashboard from JSON is refused while it has panels you can’t read.</li>
      </ul>
      <p>
        Anyone who can open a dashboard can set any value in its filters, including through the URL. Write every query with the safe{" "}
        <code>quote</code> and <code>ident</code> filters described on <Link href="/docs/dashboards/templates">Query templates</Link>.
      </p>

      <h2>Versions and concurrent edits</h2>
      <p>
        Every save is recorded in the dashboard’s history, with who saved it and when, and any version can be restored. If someone else
        saves while you are editing, your save is refused with their name, so nobody silently overwrites anyone else’s work.
      </p>

      <h2>Ownership</h2>
      <ul>
        <li>A dashboard’s settings show its owner and when it was created.</li>
        <li>Admins can hand a dashboard to another active user who is an admin or an editor on at least one team.</li>
        <li>
          When a user is deleted, each of their team and public dashboards goes to an active manager of one of the dashboard’s teams, or to
          an admin if there is none. Their private dashboards are deleted with them.
        </li>
      </ul>

      <p>
        Team roles come from Lizard or, with single sign-on, from your identity provider. See{" "}
        <Link href="/docs/integrations/sso">Single sign-on</Link>.
      </p>
    </Prose>
  );
}
