import Link from 'next/link';
export default function NotFound() {
  return <main className="notfound"><h1>The page you are looking for does not exist.</h1><p>Want this to be your link? Create an account.</p><div className="row"><Link className="btn primary" href="/register">Create account</Link><Link className="btn" href="/">Home</Link></div></main>;
}
