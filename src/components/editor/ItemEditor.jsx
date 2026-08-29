import { ChevronUp, ChevronDown, Trash2 } from "lucide-react";
import { C, SKILL_LEVELS } from "../../constants.js";
import { Input, TArea, IconBtn, Grip, inputStyle } from "./primitives.jsx";

export default function ItemEditor({ type, item, patch, remove, move, onGrip, onGripEnd }) {
  const frame = (children) => (
    <div className="rounded-lg p-3 mb-2" style={{ background: C.panel, border: `1px solid ${C.borderSoft}` }}>
      <div className="grid grid-cols-2 gap-2">{children}</div>
      <div className="flex items-center gap-1 mt-2">
        <Grip onStart={onGrip} onEnd={onGripEnd} />
        <div className="flex-1" />
        <IconBtn title="Move up" onClick={() => move(-1)}><ChevronUp size={15} /></IconBtn>
        <IconBtn title="Move down" onClick={() => move(1)}><ChevronDown size={15} /></IconBtn>
        <IconBtn title="Delete entry" danger onClick={remove}><Trash2 size={14} /></IconBtn>
      </div>
    </div>
  );

  if (type === "experience") return frame(<>
    <Input half label="Job title" value={item.role} onChange={(v) => patch({ role: v })} placeholder="Frontend Developer" />
    <Input half label="Company" value={item.company} onChange={(v) => patch({ company: v })} placeholder="TechFlow s.r.o." />
    <Input half label="Location" value={item.location} onChange={(v) => patch({ location: v })} placeholder="Bratislava" />
    <div className="grid grid-cols-2 gap-2">
      <Input half label="From" value={item.start} onChange={(v) => patch({ start: v })} placeholder="2023" />
      <Input half label="To" value={item.end} onChange={(v) => patch({ end: v })} placeholder="Present" />
    </div>
    <TArea label="Achievements — one per line" rows={4} value={item.description} onChange={(v) => patch({ description: v })}
      placeholder={"Led migration to Next.js, cutting load times 40%\nMentored 3 junior developers"} />
  </>);

  if (type === "education") return frame(<>
    <Input half label="Degree" value={item.degree} onChange={(v) => patch({ degree: v })} placeholder="B.Sc. Computer Science" />
    <Input half label="School" value={item.school} onChange={(v) => patch({ school: v })} placeholder="Technical University of Košice" />
    <Input half label="Location" value={item.location} onChange={(v) => patch({ location: v })} placeholder="Košice" />
    <div className="grid grid-cols-2 gap-2">
      <Input half label="From" value={item.start} onChange={(v) => patch({ start: v })} placeholder="2016" />
      <Input half label="To" value={item.end} onChange={(v) => patch({ end: v })} placeholder="2020" />
    </div>
    <Input label="Note (thesis, honours…)" value={item.note} onChange={(v) => patch({ note: v })} />
  </>);

  if (type === "skills") return (
    <div className="flex items-center gap-2 mb-2">
      <Grip onStart={onGrip} onEnd={onGripEnd} />
      <input style={{ ...inputStyle, flex: 1 }} value={item.name || ""} placeholder="Skill (e.g. React)" onChange={(e) => patch({ name: e.target.value })} />
      <select style={{ ...inputStyle, width: 128 }} value={item.level || 3} onChange={(e) => patch({ level: Number(e.target.value) })}>
        {SKILL_LEVELS.map((l, i) => <option key={i} value={i + 1}>{l}</option>)}
      </select>
      <IconBtn danger title="Delete" onClick={remove}><Trash2 size={14} /></IconBtn>
    </div>
  );

  if (type === "languages") return (
    <div className="flex items-center gap-2 mb-2">
      <Grip onStart={onGrip} onEnd={onGripEnd} />
      <input style={{ ...inputStyle, flex: 1 }} value={item.name || ""} placeholder="Language" onChange={(e) => patch({ name: e.target.value })} />
      <input style={{ ...inputStyle, width: 128 }} value={item.level || ""} placeholder="C1 / Native" onChange={(e) => patch({ level: e.target.value })} />
      <IconBtn danger title="Delete" onClick={remove}><Trash2 size={14} /></IconBtn>
    </div>
  );

  if (type === "certifications") return frame(<>
    <Input label="Certification" value={item.name} onChange={(v) => patch({ name: v })} placeholder="AWS Cloud Practitioner" />
    <Input half label="Issuer" value={item.issuer} onChange={(v) => patch({ issuer: v })} placeholder="Amazon Web Services" />
    <Input half label="Year" value={item.year} onChange={(v) => patch({ year: v })} placeholder="2024" />
  </>);

  return frame(<>
    <Input half label="Heading" value={item.heading} onChange={(v) => patch({ heading: v })} placeholder="Project / award name" />
    <Input half label="Subheading" value={item.sub} onChange={(v) => patch({ sub: v })} placeholder="Context" />
    <Input label="Date" value={item.date} onChange={(v) => patch({ date: v })} placeholder="2025" />
    <TArea label="Details — one per line" value={item.description} onChange={(v) => patch({ description: v })} />
  </>);
}
