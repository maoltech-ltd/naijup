"use client";

import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useAppDispatch } from "@/src/redux/hooks/dispatch";

import AuthorProtectedRoute from "@/src/components/AuthorProtectedRoute";
import {
  fetchAuthorMe,
  fetchAuthorPosts,
  fetchSuperAuthorOverview,
  fetchSuperAuthorPosts,
  updateWriterPermission,
} from "@/src/redux/slice/authorSlice";

import Link from "next/link";
import { RootState } from "@/src/redux/store";
import { motion } from "framer-motion";
import { canAccessAdminReports } from "@/src/utils/adminAccess";
import PremiumFeeEditor from "@/src/components/Premium/PremiumFeeEditor";
import PostCacheTools from "@/src/components/Admin/PostCacheTools";
import HostingBadge from "@/src/components/Admin/HostingBadge";
import VercelServerInfo from "@/src/components/Admin/VercelServerInfo";
import ClearPostCacheButton from "@/src/components/Admin/ClearPostCacheButton";
import { BarChart3, Eye, FileText, PenLine, ShieldCheck, UserPlus, Users } from "lucide-react";

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount);

const formatPeriodLabel = (start?: string, end?: string) => {
  if (!start || !end) return "";
  const startDate = new Date(start);
  const endDate = new Date(end);
  return `${startDate.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })} - ${endDate.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })}`;
};

// Page size of the API's AuthorPostsPagination.
const POSTS_PER_PAGE = 10;

export default function AuthorDashboardClient() {
  const dispatch = useAppDispatch();

  const { stats, posts, status, superOverview, superPosts, superStatus } = useSelector((state: RootState) => state.author);
  const user = useSelector((state: RootState) => state.user);
  const canViewAdminReports = canAccessAdminReports(user);
  const monthlyStats = stats?.monthly_stats;

  const [postsPage, setPostsPage] = useState(1);
  const [selectedWriterId, setSelectedWriterId] = useState<number | null>(null);

  useEffect(() => {
    if (!user?.token) return;
    if (user?.token) {
      if (user.isAuthor) {
        dispatch(fetchAuthorMe(user.token));
      }
      if (canAccessAdminReports(user)) {
        dispatch(fetchSuperAuthorOverview(user.token));
      }
    }
  }, [user, dispatch]);

  useEffect(() => {
    if (!user?.token || !user.isAuthor) return;
    dispatch(fetchAuthorPosts({ token: user.token, page: postsPage }));
  }, [user?.token, user?.isAuthor, postsPage, dispatch]);

  useEffect(() => {
    if (!user?.token || !selectedWriterId) return;
    dispatch(fetchSuperAuthorPosts({ token: user.token, authorId: selectedWriterId }));
  }, [dispatch, selectedWriterId, user?.token]);

  if (!user) return null;

  return (
    <div className="p-8 space-y-10 bg-gray-100 dark:bg-dark min-h-screen transition duration-300">
      <AuthorProtectedRoute>
        {() => (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="text-3xl font-bold text-gray-900 dark:text-light">
              Welcome, {user.firstName}
            </h1>
            {canViewAdminReports && (
              <p className="mt-2 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-100">
                <ShieldCheck size={16} />
                Master author access enabled
              </p>
            )}
            {canViewAdminReports && (
              <div className="mb-6">
                {process.env.NEXT_PUBLIC_HOSTING === "vercel" ? (
                  user.token && <VercelServerInfo token={user.token} />
                ) : (
                  <HostingBadge />
                )}
              </div>
            )}

            {/* Stats Section */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Stats */}
              <motion.div
                layout="position"
                whileHover={{ scale: 1.02 }}
                className="p-6 bg-white dark:bg-dark rounded-xl shadow-md hover:shadow-xl transition"
              >
                <h2 className="text-xl font-semibold text-gray-900 dark:text-light">Your Stats</h2>

                {!stats ? (
                  <p className="mt-3 text-gray-500 dark:text-light">
                    {user.isAuthor ? "Loading stats..." : "Master console access only."}
                  </p>
                ) : (
                  <div className="mt-3 text-gray-700 dark:text-light space-y-1">
                    <p>Total Posts: {stats.total_posts}</p>
                    <p>Total Views: {stats.total_views}</p>
                    <p>Avg Views/Post: {stats.average_views_per_post?.toFixed(1)}</p>
                    {monthlyStats && (
                      <>
                        <p className="pt-2 text-sm font-semibold text-gray-900 dark:text-light">
                          Current 28th cycle
                        </p>
                        <p className="text-sm">{formatPeriodLabel(monthlyStats.period_start, monthlyStats.period_end)}</p>
                        <p>Monthly Posts: {monthlyStats.monthly_total_posts}</p>
                        <p>Monthly Views: {monthlyStats.monthly_total_views}</p>
                        <p className="font-semibold text-green-700 dark:text-green-400">
                          Amount Due: {formatCurrency(monthlyStats.monthly_amount_due)}
                        </p>
                      </>
                    )}
                  </div>
                )}
              </motion.div>

              {/* Quick Actions */}
              <motion.div
                layout="position"
                whileHover={{ scale: 1.02 }}
                className="p-6 bg-white dark:bg-dark rounded-xl shadow-md hover:shadow-xl transition"
              >
                <h2 className="text-xl font-semibold text-gray-900 dark:text-light">Quick Actions</h2>
                <div className="flex flex-col space-y-3 mt-3">
                  <Link
                    href="/createpost"
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg text-center hover:bg-blue-700 transition"
                  >
                    Create New Post
                  </Link>
                  <a
                    href="#your-posts"
                    className="px-4 py-2 bg-gray-700 text-white rounded-lg text-center hover:bg-gray-800 transition"
                  >
                    Manage Posts
                  </a>
                  {canViewAdminReports && (
                    <Link
                      href="/admin/reports"
                      className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-center hover:bg-emerald-700 transition"
                    >
                      Open Admin Reports
                    </Link>
                  )}
                  {canViewAdminReports && (
                    <Link
                      href="/admin/premium"
                      className="px-4 py-2 bg-amber-600 text-white rounded-lg text-center hover:bg-amber-700 transition"
                    >
                      Manage Premium
                    </Link>
                  )}
                </div>
              </motion.div>

              {/* Profile */}
              <motion.div
                layout="position"
                whileHover={{ scale: 1.02 }}
                className="p-6 bg-white dark:bg-dark rounded-xl shadow-md hover:shadow-xl transition"
              >
                <h2 className="text-xl font-semibold text-gray-900 dark:text-light">Profile</h2>
                <p className="mt-3 text-gray-700 dark:text-light">{user.userEmail}</p>
                <Link
                  href="/edituserprofile"
                  className="block mt-4 px-4 py-2 bg-green-600 text-white rounded-lg text-center hover:bg-green-700 transition"
                >
                  Edit Profile
                </Link>
                {user.isAuthor && user.userName && (
                  <Link
                    href={`/user/${user.userName}`}
                    className="block mt-3 px-4 py-2 border border-gray-300 text-gray-900 dark:border-gray-600 dark:text-light rounded-lg text-center hover:border-accent transition"
                  >
                    View public author page
                  </Link>
                )}
              </motion.div>
            </div>

            {canViewAdminReports && (
              <div className="mt-10 rounded-xl bg-white p-6 shadow-md dark:bg-dark">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-emerald-700 dark:text-emerald-300">
                      <ShieldCheck size={16} />
                      Master Author Console
                    </p>
                    <h2 className="mt-2 text-2xl font-semibold text-gray-900 dark:text-light">
                      Writer insights and permissions
                    </h2>
                    {superOverview?.totals && (
                      <p className="mt-1 text-sm text-gray-600 dark:text-light/60">
                        Cycle: {formatPeriodLabel(superOverview.totals.period_start, superOverview.totals.period_end)}
                      </p>
                    )}
                  </div>
                  <Link
                    href="/admin/reports"
                    className="rounded-lg border border-emerald-200 px-4 py-2 text-sm font-semibold text-emerald-700 hover:border-emerald-600 dark:border-emerald-900 dark:text-emerald-300"
                  >
                    Full reports
                  </Link>
                </div>

                {superOverview?.totals && (
                  <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-6">
                    {[
                      { label: "Writers", value: superOverview.totals.writers, icon: Users },
                      { label: "All Posts", value: superOverview.totals.posts, icon: FileText },
                      { label: "All Views", value: superOverview.totals.views, icon: Eye },
                      { label: "Cycle Posts", value: superOverview.totals.monthly_posts, icon: PenLine },
                      { label: "Cycle Views", value: superOverview.totals.monthly_views, icon: BarChart3 },
                      { label: "Due", value: formatCurrency(superOverview.totals.amount_due), icon: ShieldCheck },
                    ].map((item) => {
                      const Icon = item.icon;
                      return (
                        <div key={item.label} className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
                          <Icon size={18} className="text-emerald-600 dark:text-emerald-300" />
                          <p className="mt-2 text-xl font-bold text-gray-900 dark:text-light">{item.value}</p>
                          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-light/50">
                            {item.label}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}

                {user.token && <PremiumFeeEditor token={user.token} />}
                {user.token && <PostCacheTools token={user.token} />}

                <div className="mt-8 grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
                  <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-700">
                    <h3 className="flex items-center gap-2 font-semibold text-gray-900 dark:text-light">
                      <UserPlus size={18} />
                      Choose writer
                    </h3>
                    <div className="mt-4 max-h-96 space-y-3 overflow-y-auto pr-1">
                      {superOverview?.candidates?.map((candidate) => (
                        <div
                          key={candidate.id}
                          className="rounded-lg border border-gray-100 p-3 dark:border-gray-700"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <button
                              type="button"
                              onClick={() => {
                                if (candidate.is_author) setSelectedWriterId(candidate.id);
                              }}
                              className="text-left"
                            >
                              <p className="font-semibold text-gray-900 dark:text-light">
                                {[candidate.first_name, candidate.last_name].filter(Boolean).join(" ") || candidate.username}
                              </p>
                              <p className="text-xs text-gray-500 dark:text-light/50">{candidate.email}</p>
                              <p className="mt-1 text-xs text-gray-500 dark:text-light/50">
                                {candidate.posts_count} posts
                              </p>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (!user?.token) return;
                                dispatch(updateWriterPermission({
                                  token: user.token,
                                  userId: candidate.id,
                                  isAuthor: !candidate.is_author,
                                })).then(() => dispatch(fetchSuperAuthorOverview(user.token)));
                              }}
                              className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
                                candidate.is_author
                                  ? "bg-red-50 text-red-700 hover:bg-red-100 dark:bg-red-950/30 dark:text-red-200"
                                  : "bg-emerald-600 text-white hover:bg-emerald-700"
                              }`}
                            >
                              {candidate.is_author ? "Remove" : "Make writer"}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-700">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h3 className="font-semibold text-gray-900 dark:text-light">
                        Writer performance
                      </h3>
                      <select
                        value={selectedWriterId ?? ""}
                        onChange={(event) => setSelectedWriterId(Number(event.target.value) || null)}
                        className="rounded-md border-gray-300 text-sm dark:border-gray-700 dark:bg-dark dark:text-light"
                      >
                        <option value="">Select writer</option>
                        {superOverview?.writers?.map((writer) => (
                          <option key={writer.author_id} value={writer.author_id}>
                            {writer.first_name || writer.username} - {writer.total_posts} posts
                          </option>
                        ))}
                      </select>
                    </div>

                    {selectedWriterId ? (
                      <div className="mt-4">
                        {superPosts?.author && (
                          <div className="mb-4 rounded-lg bg-gray-50 p-3 text-sm dark:bg-gray-800">
                            <p className="font-semibold text-gray-900 dark:text-light">
                              {[superPosts.author.first_name, superPosts.author.last_name].filter(Boolean).join(" ") || superPosts.author.username}
                            </p>
                            <p className="text-gray-500 dark:text-light/50">{superPosts.author.email}</p>
                          </div>
                        )}
                        <div className="space-y-3">
                          {superPosts?.results?.map((post) => (
                            <div key={post.id} className="rounded-lg border border-gray-100 p-3 dark:border-gray-700">
                              <Link
                                href={`/blog/${post.slug}`}
                                className="font-semibold text-gray-900 hover:text-blue-700 dark:text-light dark:hover:text-blue-300"
                              >
                                {post.title}
                              </Link>
                              <div className="mt-2 flex flex-wrap gap-3 text-xs text-gray-500 dark:text-light/50">
                                <span>{post.category}</span>
                                <span>{post.total_views} total views</span>
                                <span>{post.monthly_views} cycle views</span>
                                <ClearPostCacheButton slug={post.slug} token={user.token} />
                              </div>
                            </div>
                          ))}
                          {superStatus !== "loading" && selectedWriterId && !superPosts?.results?.length && (
                            <p className="text-sm text-gray-500 dark:text-light/50">No posts found for this writer.</p>
                          )}
                        </div>
                      </div>
                    ) : (
                      <p className="mt-4 text-sm text-gray-500 dark:text-light/50">
                        Select a writer to inspect their post stats.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Posts Section */}
            <div id="your-posts" className="mt-10 p-6 bg-white dark:bg-dark rounded-xl shadow-md">
              <h2 className="text-2xl font-semibold mb-6 text-gray-900 dark:text-light">
                Your Posts
              </h2>
              {monthlyStats && (
                <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-100">
                  Monthly payout for {formatPeriodLabel(monthlyStats.period_start, monthlyStats.period_end)}:{" "}
                  <span className="font-semibold">{formatCurrency(monthlyStats.monthly_amount_due)}</span>
                </div>
              )}

              {status === "loading" && (
                <p className="text-gray-600 dark:text-light">Loading posts...</p>
              )}

              {status === "failed" && (
                <p className="text-sm text-red-600 dark:text-red-400">
                  Your posts could not be loaded. Please refresh, or sign in again.
                </p>
              )}
              {status === "succeeded" && posts?.count === 0 && (
                <p className="text-sm text-gray-600 dark:text-light/70">You haven&apos;t published a post yet.</p>
              )}

              <ul className="divide-y divide-gray-200 dark:divide-gray-700">
                {posts?.results?.map((post) => (
                  <li key={post.id} className="py-4">
                    <Link
                      href={`/blog/${post.slug}`}
                      className="font-semibold text-gray-900 hover:text-accent dark:text-light dark:hover:text-accentDark"
                    >
                      {post.title}
                    </Link>
                    <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-600 dark:text-light/60">
                      <span className="capitalize">{post.category}</span>
                      <span>{new Date(post.publication_date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</span>
                      <span>{(post.stats?.total_views ?? 0).toLocaleString()} reads</span>
                      <span>{(post.stats?.unique_views ?? 0).toLocaleString()} unique</span>
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-4 text-sm">
                      <Link
                        href={`/editpost/${post.slug}`}
                        className="font-semibold text-accent underline underline-offset-4 dark:text-accentDark"
                      >
                        Edit
                      </Link>
                      <ClearPostCacheButton slug={post.slug} token={user.token} />
                    </div>
                  </li>
                ))}
              </ul>

              {(posts?.previous || posts?.next) && (
                <nav aria-label="Your posts pages" className="mt-4 flex items-center justify-between text-sm">
                  <button
                    type="button"
                    disabled={!posts.previous || status === "loading"}
                    onClick={() => setPostsPage((page) => page - 1)}
                    className="rounded-lg border border-gray-300 px-4 py-2 font-semibold text-gray-900 disabled:opacity-40 dark:border-gray-600 dark:text-light"
                  >
                    Newer
                  </button>
                  <span className="text-gray-600 dark:text-light/60">
                    Page {postsPage} of {Math.ceil(posts.count / POSTS_PER_PAGE)}
                  </span>
                  <button
                    type="button"
                    disabled={!posts.next || status === "loading"}
                    onClick={() => setPostsPage((page) => page + 1)}
                    className="rounded-lg border border-gray-300 px-4 py-2 font-semibold text-gray-900 disabled:opacity-40 dark:border-gray-600 dark:text-light"
                  >
                    Older
                  </button>
                </nav>
              )}
            </div>
          </motion.div>
        )}
      </AuthorProtectedRoute>
    </div>
  );
}
