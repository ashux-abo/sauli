import type { Route } from "./+types/home";
import {sampleEntries} from "../data/sampleEntries"
import { EntryRecordCard } from "~/components/dashboard/EntryRecordComponent";

export function meta({ }: Route.MetaArgs) {
  return [
    { title: "Sauli" },
    { name: "description", content: "Welcome to React Router!" },
  ];
}

export default function Home() {
  return (
    <>
      <div className="space-y-4">
        <h1 className="text-xl font-bold p-5">Good Morning, Kristine!</h1>
      </div>
      {
        sampleEntries.map((entry) => (
          <EntryRecordCard key={entry.id} entry={entry}/>
        ))
      }
    </>
  )
}
