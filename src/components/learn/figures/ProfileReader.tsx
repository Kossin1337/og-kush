"use client";

import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { useRef, useState } from "react";
import { useCrossing } from "@/components/research/useCrossing";
import styles from "./ProfileReader.module.scss";

export interface ReadableProfile {
  id: string;
  name: string;
  n: number;
  rows: { id: string; name: string; color: string; mean: number; sd: number }[];
  tooLow: string[];
  notDetected: string[];
}

const STEPS = [
  {
    id: "read-order",
    title: "The order",
    text: "Which terpene came first, and which followed? For many strains this is all a source gives.",
  },
  {
    id: "read-amounts",
    title: "The amounts",
    text: "Now the bars show milligrams per gram of flower, averaged over the samples. Close neighbours may swap places in the next batch.",
  },
  {
    id: "read-spread",
    title: "The spread",
    text: "The line shows one standard deviation either side of the average. Where it is nearly as long as the bar, the average tells you little about any single jar.",
  },
  {
    id: "read-blanks",
    title: "The blanks",
    text: "Finally, look at what is missing, and why. Too low to measure, not detected and never tested are three different things.",
  },
] as const;

const list = (names: string[]) =>
  names.length > 0 ? names.join(", ") : "None";

export default function ProfileReader({
  profiles,
  untested,
}: {
  profiles: ReadableProfile[];
  untested: string[];
}) {
  const root = useRef<HTMLDivElement>(null);
  const at = useCrossing(root, "[data-step]", "", 55);
  const step = Math.max(
    0,
    STEPS.findIndex(({ id }) => id === at),
  );
  const [id, setId] = useState(profiles[0]?.id ?? "");
  const reduceMotion = useReducedMotion();
  const profile = profiles.find((item) => item.id === id);
  if (!profile) return null;

  const max = Math.max(...profile.rows.map(({ mean, sd }) => mean + sd));
  const percent = (value: number) => `${(Math.max(value, 0) / max) * 100}%`;
  const transition = {
    duration: reduceMotion ? 0 : 0.45,
    ease: "easeOut" as const,
  };

  return (
    <div ref={root} className={styles.run}>
      <div className={styles.picture}>
        <label className={styles.choose}>
          <span>Strain</span>
          <select value={id} onChange={(event) => setId(event.target.value)}>
            {profiles.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} ({item.n} samples)
              </option>
            ))}
          </select>
        </label>
        <div className={styles.reader}>
          {/* The roles keep this a table for screen readers when rows turn into grids on small screens. */}
          <table role="table">
            <caption role="caption">
              <Link href={`/strains/${profile.id}`}>{profile.name}</Link>,
              average of {profile.n} samples
              {step > 0 && ", in mg/g"}
            </caption>
            <thead>
              <tr>
                <th scope="col">Terpene</th>
                <th scope="col">Chart</th>
                <th scope="col">Amount</th>
              </tr>
            </thead>
            <tbody>
              {profile.rows.map((row, index) => (
                <tr key={row.id} role="row">
                  <th scope="row" role="rowheader">
                    {row.name}
                  </th>
                  <td role="cell">
                    <span className={styles.track} aria-hidden="true">
                      <motion.span
                        className={styles.bar}
                        initial={false}
                        animate={{
                          width: step === 0 ? "2.5rem" : percent(row.mean),
                        }}
                        transition={transition}
                        style={{ background: row.color }}
                      />
                      {step >= 2 && (
                        <motion.span
                          className={styles.range}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={transition}
                          style={{
                            left: percent(row.mean - row.sd),
                            right: `calc(100% - ${percent(row.mean + row.sd)})`,
                          }}
                        />
                      )}
                    </span>
                  </td>
                  <td role="cell">
                    {step === 0 ? (
                      `${index + 1}${["st", "nd", "rd"][index] ?? "th"}`
                    ) : (
                      <>
                        {row.mean.toFixed(1)}
                        {step >= 2 && <span> ± {row.sd.toFixed(1)}</span>}
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <dl className={styles.blanks} data-on={step === 3 || undefined}>
          <div>
            <dt>Too low to measure</dt>
            <dd>{list(profile.tooLow)}</dd>
          </div>
          <div>
            <dt>Not detected</dt>
            <dd>{list(profile.notDetected)}</dd>
          </div>
          <div>
            <dt>Never tested in this study</dt>
            <dd>{list(untested)}</dd>
          </div>
        </dl>
      </div>
      <ol className={styles.steps}>
        {STEPS.map(({ id: key, title, text }, index) => (
          <li
            key={key}
            id={key}
            data-step
            data-now={index === step || undefined}
          >
            <h3>{title}</h3>
            <p>{text}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
