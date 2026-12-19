import { History, LayoutPanelLeft, Link2, Table2 } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { SectionHeader } from "./section-header";

interface Remembered {
  icon: LucideIcon;
  title: string;
  items: string[];
}

const remembered: Remembered[] = [
  {
    icon: LayoutPanelLeft,
    title: "Your layout",
    items: ["Sidebar open or closed", "The connection you were last in", "Pinned dashboards and views", "Which sections are expanded"]
  },
  {
    icon: Table2,
    title: "Every table",
    items: [
      "Column widths and hidden columns",
      "Table, kanban, gallery, calendar or tree",
      "Kanban grouping and calendar date field",
      "Saved views, shared or private"
    ]
  },
  {
    icon: Link2,
    title: "Your work",
    items: ["Filters and sort, kept in the URL", "SQL or search mode in Explore", "AI scope per connection", "Dashboard library filters"]
  },
  {
    icon: History,
    title: "What changed",
    items: [
      "Revision history on every record",
      "Dashboard versions you can restore",
      "An audit log of every query and write",
      "Comments left on rows"
    ]
  }
];

export function Craft() {
  return (
    <section id="craft" className="border-t border-border-primary py-24 sm:py-32">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeader eyebrow="Built with care" title="Built for the relief of a tool that never lets you down">
              Twelve years of building software teach you that people don’t remember features. They remember the evening a tool lost their
              work, and the quiet relief of one that never does. Lizard was made, detail by detail, for that relief.
            </SectionHeader>

            <figure className="mt-10 border-l-2 border-accent-soft-border pl-5">
              <blockquote className="text-lg leading-8 tracking-[-0.01em] text-text-primary text-pretty">
                “Software is full of small betrayals: the filter that resets, the change nobody can explain. Lizard was built to spare you
                every one of them, slowly and by hand, because the people who keep data running deserve a tool that remembers them.”
              </blockquote>
              <figcaption className="mt-4 text-sm text-text-muted">From the maker of Lizard</figcaption>
            </figure>
          </div>

          <div className="lg:col-span-7">
            <div className="card-raised p-6 sm:p-8">
              <p className="text-[13px] font-medium text-accent">Pick up exactly where you left off</p>
              <h3 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-text-primary text-balance">
                Close the tab today, come back next year. It’s all where you left it.
              </h3>
              <p className="mt-3 text-sm leading-6 text-text-secondary">
                Every adjustment is saved to Lizard’s own database as you make it, not to your browser. Switch laptops, clear your cache or
                sign in from somewhere new, and the console opens in the same state.
              </p>

              <div className="mt-8 grid grid-cols-1 gap-x-8 gap-y-7 sm:grid-cols-2">
                {remembered.map((group) => (
                  <div key={group.title}>
                    <div className="flex items-center gap-2.5">
                      <span className="icon-tile">
                        <group.icon className="h-4 w-4" />
                      </span>
                      <p className="text-sm font-medium text-text-primary">{group.title}</p>
                    </div>
                    <ul className="mt-3 space-y-1.5 text-sm leading-6 text-text-secondary">
                      {group.items.map((item) => (
                        <li key={item} className="flex gap-2.5">
                          <span className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-accent" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
