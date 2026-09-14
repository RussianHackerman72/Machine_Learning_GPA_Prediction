import type { Metadata } from "next";

import edaJson from "../../../public/data/eda.json";
import { EdaDashboard } from "./EdaDashboard";
import type { EdaData } from "@/lib/eda";

export const metadata: Metadata = {
  title: "EDA Dashboard — GradeOwl",
};

// The JSON is generated, so its inferred literal type is far more specific than
// the schema the components consume. One assertion at the boundary keeps every
// component below it properly typed.
const eda = edaJson as unknown as EdaData;

export default function EdaPage() {
  return <EdaDashboard data={eda} />;
}
