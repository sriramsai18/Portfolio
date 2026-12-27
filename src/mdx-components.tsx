import type { MDXComponents } from "mdx/types";

/** The steps of a system, in order. */
function Flow({ steps }: { steps: [string, string][] }) {
  return (
    <ol className="my-6 border-l-2 border-blue">
      {steps.map(([name, text]) => (
        <li key={name} className="relative py-2.5 pl-6 before:absolute before:-left-[6px] before:top-[1.35rem] before:size-2.5 before:bg-blue">
          <strong className="font-display text-lg font-bold">{name}</strong>
          <span className="block text-muted">{text}</span>
        </li>
      ))}
    </ol>
  );
}

function Results({ rows }: { rows: [string, string][] }) {
  return (
    <table className="my-6 w-full border-collapse text-left">
      <tbody>
        {rows.map(([name, value]) => (
          <tr key={name} className="border-t border-rule last:border-b">
            <th scope="row" className="py-3 pr-4 font-normal">{name}</th>
            <td className="min-w-[8rem] py-3 text-right font-semibold tabular-nums text-balance">{value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function useMDXComponents(): MDXComponents {
  return { Flow, Results };
}
