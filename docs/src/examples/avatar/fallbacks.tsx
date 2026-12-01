import { Avatar } from '@ksojecki/purpose-ui/data';

const portrait = `data:image/svg+xml,${encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 96">
    <path fill="#e6b879" d="M0 0h120v96H0z"/>
    <circle cx="62" cy="46" r="34" fill="#f4d6a8"/>
    <path fill="#3b6f69" d="M26 96c2-15 15-25 34-25s32 10 34 25z"/>
    <path fill="#29262a" d="M38 51V38a22 22 0 0 1 44 0v17c0 14-10 22-22 22s-22-10-22-26z"/>
    <path fill="#c48260" d="M54 61h12v14a6 6 0 0 1-12 0z"/>
    <path fill="#e5a17a" d="M44 40c9-1 17-7 22-13 2 8 6 12 10 13v10c0 11-7 20-16 20s-16-9-16-20z"/>
    <path fill="none" stroke="#432d2a" stroke-linecap="round" stroke-width="2" d="M51 47h2m14 0h2m-13 9q4 4 8 0"/>
  </svg>
`)}`;

export default function AvatarFallbacks() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Avatar name="Maya Chen" size="lg" src={portrait} />
      <Avatar name="Kamil Sojecki" size="lg" />
      <Avatar name="" size="lg" />
    </div>
  );
}
