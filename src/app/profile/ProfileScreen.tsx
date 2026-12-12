'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signOutAction } from '@/lib/actions/auth';
import { updateProfile } from '@/lib/actions/social';
import type { getUserProfileData } from '@/lib/dal/social';
import { useCamino } from '@/lib/state/store';
import { routes } from '@/lib/routes';
import { Photo } from '@/components/ui/Photo';
import { IconShield } from '@/components/ui/Icon';
import styles from './ProfileScreen.module.css';

type ProfileData = Awaited<ReturnType<typeof getUserProfileData>>;

const LINKS = [
  { href: routes.messages, label: 'Messages' },
  { href: routes.wallet, label: 'Bookings & receipts' },
  { href: routes.saved, label: 'Saved trips' },
  { href: routes.impact, label: 'Impact & certificate' },
];

export function ProfileScreen({ profile }: { profile: ProfileData }) {
  const router = useRouter();
  const { showToast } = useCamino();
  const [, startTransition] = useTransition();

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(profile.name);
  const [home, setHome] = useState(profile.home === 'Camino traveller' ? '' : profile.home);
  const [bio, setBio] = useState(profile.bio);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(profile.avatarUrl);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const stats = [
    { n: String(profile.stats.tripsJoined), l: 'trips joined' },
    { n: String(profile.stats.volunteerHours), l: 'volunteer hours' },
    { n: String(profile.stats.activeGroups), l: 'active groups' },
  ];

  async function onUploadAvatar(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('folder', 'avatars');
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Upload failed');
        return;
      }
      setAvatarUrl(data.url);
      showToast('Photo uploaded — save changes to apply');
    } finally {
      setUploading(false);
    }
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const res = await updateProfile({ name, home, bio, avatarUrl });
    setSaving(false);
    if (!res.ok) {
      showToast(res.error);
      return;
    }
    setEditing(false);
    showToast('Profile updated');
    startTransition(() => router.refresh());
  }

  return (
    <main className={`st-fade ${styles.main}`}>
      <header className={styles.head}>
        <span className={styles.avatar} style={{ overflow: 'hidden' }}>
          {profile.avatarUrl ? <Photo src={profile.avatarUrl} alt={profile.name} /> : profile.initials}
        </span>
        <div style={{ flex: 1, minWidth: 200 }}>
          <h1 className={styles.h1}>{profile.name}</h1>
          <div style={{ color: 'var(--color-neutral-600)' }}>
            {profile.home} · joined {profile.joinedYear}
          </div>
          {profile.bio && (
            <p style={{ margin: '6px 0 0', fontSize: 14, color: 'var(--color-neutral-700)' }}>
              {profile.bio}
            </p>
          )}
        </div>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => setEditing((v) => !v)}
        >
          {editing ? 'Close' : 'Edit profile'}
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => router.push(routes.settings)}
        >
          Settings
        </button>
        <form action={signOutAction} style={{ display: 'contents' }}>
          <button type="submit" className="btn btn-ghost">
            Log out
          </button>
        </form>
      </header>

      {editing && (
        <form className="card" style={{ padding: 22, marginBottom: 24, gap: 14 }} onSubmit={save}>
          <div style={{ fontFamily: 'var(--font-heading)', fontSize: 18 }}>Edit profile</div>
          <div style={{ display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
            <span className={styles.avatar} style={{ width: 56, height: 56, overflow: 'hidden' }}>
              {avatarUrl ? <Photo src={avatarUrl} alt="" /> : profile.initials}
            </span>
            <label className="btn btn-secondary" style={{ cursor: 'pointer' }}>
              {uploading ? 'Uploading…' : 'Upload avatar'}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={onUploadAvatar}
                hidden
              />
            </label>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
            <div className="field">
              <label htmlFor="pf-name">Full name</label>
              <input
                id="pf-name"
                className="input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="pf-home">Home city</label>
              <input
                id="pf-home"
                className="input"
                value={home}
                onChange={(e) => setHome(e.target.value)}
                placeholder="Lisbon, Portugal"
              />
            </div>
          </div>
          <div className="field">
            <label htmlFor="pf-bio">Bio</label>
            <textarea
              id="pf-bio"
              className="input"
              style={{ minHeight: 72, padding: '10px 12px' }}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="A line about your interests and past volunteering…"
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <button type="button" className="btn btn-ghost" onClick={() => setEditing(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving || uploading}>
              {saving ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </form>
      )}

      <nav className={styles.quickLinks} aria-label="Your account">
        {LINKS.map((l) => (
          <Link key={l.href} href={l.href} className={`btn btn-ghost ${styles.quickLink}`}>
            {l.label}
          </Link>
        ))}
      </nav>

      <div className={styles.stats}>
        {stats.map((s) => (
          <div key={s.l} className="card" style={{ padding: 20, textAlign: 'center' }}>
            <div className={styles.statN}>{s.n}</div>
            <div style={{ fontSize: 13, color: 'var(--color-neutral-600)' }}>{s.l}</div>
          </div>
        ))}
      </div>

      <Link href={routes.impact} className={`card elev-sm ${styles.impact}`}>
        <span className={styles.impactIcon}>
          <IconShield size={26} />
        </span>
        <div style={{ flex: 1 }}>
          <div className={styles.impactTitle}>Your impact</div>
          <div style={{ fontSize: 13, color: 'var(--color-neutral-700)' }}>
            {profile.stats.volunteerHours} hours · {profile.stats.tripsJoined}{' '}
            {profile.stats.tripsJoined === 1 ? 'trip' : 'trips'} · {profile.stats.countries}{' '}
            {profile.stats.countries === 1 ? 'country' : 'countries'}
          </div>
        </div>
        <span className="btn btn-secondary">View impact</span>
      </Link>

      <h2 className={styles.h2}>Upcoming</h2>
      {profile.upcoming.length === 0 ? (
        <div className="card" style={{ padding: 28, textAlign: 'center', marginBottom: 24 }}>
          <p style={{ margin: '0 0 12px', color: 'var(--color-neutral-600)', fontSize: 14 }}>
            You haven’t joined an upcoming trip yet.
          </p>
          <Link href={routes.discover} className="btn btn-primary">
            Explore open trips
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 }}>
          {profile.upcoming.map((u) => (
            <Link key={u.id} href={routes.group(u.id)} className={`card elev-sm ${styles.upcoming}`}>
              <div className={`washed ${styles.upThumb}`}>
                <Photo src={u.img} alt="" />
              </div>
              <div style={{ flex: 1 }}>
                <div className={styles.impactTitle}>{u.name}</div>
                <div style={{ fontSize: 13, color: 'var(--color-neutral-600)' }}>{u.dates}</div>
              </div>
              <span className="btn btn-secondary">Open group</span>
            </Link>
          ))}
        </div>
      )}

      {profile.past.length > 0 && (
        <>
          <h2 className={styles.h2}>Past trips</h2>
          <div className={styles.pastGrid}>
            {profile.past.map((p) => (
              <Link
                key={p.id}
                href={routes.tripRecap(p.id)}
                className={`washed ${styles.pastCell}`}
              >
                <Photo src={p.img} alt={p.label} />
                <span className={styles.pastLabel}>{p.label}</span>
              </Link>
            ))}
          </div>
        </>
      )}
      <div className="card" style={{ padding: 20, marginTop: 24, display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: 220 }}>
          <div style={{ fontFamily: 'var(--font-heading)', fontSize: 18 }}>Invite friends to Camino</div>
          <div style={{ fontSize: 13, color: 'var(--color-neutral-600)', marginTop: 2 }}>
            Your code: <b>{profile.referralCode}</b> · {profile.referralsCount}{' '}
            {profile.referralsCount === 1 ? 'friend' : 'friends'} joined
          </div>
        </div>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={async () => {
            const url = `${window.location.origin}${routes.signup}?ref=${encodeURIComponent(profile.referralCode)}`;
            await navigator.clipboard.writeText(url);
            showToast('Invite link copied!');
          }}
        >
          Copy invite link
        </button>
      </div>
    </main>
  );
}
