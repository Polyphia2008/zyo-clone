import { Footer, Nav } from './Site';
export default function Info({ title, children }: { title: string; children: React.ReactNode }) {
  return <><Nav solid /><main className="info"><h1>{title}</h1>{children}</main><Footer /></>;
}
