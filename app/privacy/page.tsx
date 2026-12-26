import Info from '@/components/site/Info';
export default function Page() {
  return <Info title="Privacy"><p>This demo stores your account, profile content and anonymous visit statistics in a local SQLite database. Visitor identifiers are salted hashes; raw IP addresses are not stored.</p></Info>;
}
