"use client";
import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import { CalendarDays, ExternalLink, LayoutDashboard, LogOut, Pencil } from "lucide-react";
import { logoutUser } from "@/src/redux/slice/userSlice";
import { clearAuthorData, fetchAuthorMe } from "@/src/redux/slice/authorSlice";
import { useAppDispatch } from "@/src/redux/hooks/dispatch";
import { RootState } from "@/src/redux/store";
import { bioParagraphs, formatReads } from "@/src/utils";

const actionClass =
  "inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors focus-ring";
const outlineClass = `${actionClass} border border-slate-300 text-dark hover:border-accent hover:text-accent dark:border-slate-600 dark:text-light dark:hover:border-accentDark dark:hover:text-accentDark`;

const ProfileDetails = ({ user }: any) => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const stats = useSelector((state: RootState) => state.author.stats);

  useEffect(() => {
    if (user.isAuthor && user.token) dispatch(fetchAuthorMe(user.token));
  }, [user.isAuthor, user.token, dispatch]);

  const handleLogout = () => {
    dispatch(logoutUser());
    dispatch(clearAuthorData());
    router.push("/signin");
  };

  const name = [user.firstName, user.lastName].filter(Boolean).join(" ") || user.userName || "Your profile";
  const bio = bioParagraphs(user.bio);

  return (
    <section className="mx-auto max-w-4xl px-4 py-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-700 dark:bg-slate-900 md:p-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex min-w-0 items-center gap-4">
            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full bg-dark/5 dark:bg-light/5 md:h-28 md:w-28">
              <Image
                src={user.profilePicture || "/image/profile-img-128.png"}
                alt={name}
                fill
                sizes="112px"
                className="object-cover"
              />
            </div>
            <div className="min-w-0">
              <h1 className="break-words text-2xl font-bold text-dark dark:text-light md:text-3xl">{name}</h1>
              {user.userName && <p className="text-gray dark:text-light/60">@{user.userName}</p>}
              {user.isAuthor && (
                <span className="mt-2 inline-block rounded-full bg-accent/10 px-3 py-0.5 text-xs font-semibold text-accent dark:bg-accentDark/20 dark:text-accentDark">
                  NaijUp Author
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link href="/edituserprofile" className={outlineClass}>
              <Pencil className="h-4 w-4" aria-hidden />
              Edit profile
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className={`${actionClass} bg-red-600 text-white hover:bg-red-700`}
            >
              <LogOut className="h-4 w-4" aria-hidden />
              Log out
            </button>
          </div>
        </div>

        {user.isAuthor && (
          <div className="mt-8 border-t border-slate-200 pt-6 dark:border-slate-700">
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: "Stories", value: stats?.total_posts },
                { label: "Reads", value: stats?.total_views },
                { label: "Reads per story", value: stats?.average_views_per_post },
              ].map((item) => (
                <div key={item.label} className="rounded-xl bg-surface-light px-2 py-4 text-center dark:bg-surface-dark">
                  <p className="text-2xl font-bold text-dark dark:text-light">
                    {item.value == null ? "–" : formatReads(item.value)}
                  </p>
                  <p className="text-xs font-medium text-gray dark:text-light/60">{item.label}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link href="/dashboard" className={outlineClass}>
                <LayoutDashboard className="h-4 w-4" aria-hidden />
                Author dashboard
              </Link>
              {user.userName && (
                <Link href={`/user/${user.userName}`} className={outlineClass}>
                  <ExternalLink className="h-4 w-4" aria-hidden />
                  Public author page
                </Link>
              )}
            </div>
          </div>
        )}

        <div className="mt-8">
          <h2 className="text-lg font-semibold text-dark dark:text-light">About</h2>
          <div className="mt-3 space-y-3 leading-relaxed text-slate-700 dark:text-light/75">
            {bio.length ? (
              bio.map((paragraph, index) => <p key={index}>{paragraph}</p>)
            ) : (
              <p>You haven&apos;t added a bio yet.</p>
            )}
          </div>
        </div>

        {user.createdAt && (
          <p className="mt-8 flex items-center gap-2 text-sm text-gray dark:text-light/60">
            <CalendarDays className="h-4 w-4" aria-hidden />
            Member since{" "}
            {new Date(user.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
          </p>
        )}
      </div>
    </section>
  );
};

export default ProfileDetails;
