"use client";

import { Suspense, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ImagePlus, Pencil, Plus } from "lucide-react";
import { toast } from "sonner";
import { PasswordField } from "@/app/auth/_components/fields";
import { LocalPicture, okImage } from "@/components/site/LocalPicture";
import { Modal } from "@/components/site/Modal";
import { MAJORS, majorName } from "@/constants/majors";
import { useAdminCreateUserMutation, useAdminUpdateUserMutation, useGetAllUsersQuery } from "@/store/queries/auth";
import { useSetPlanMutation } from "@/store/queries/pro";
import type { AuthUser } from "@/types";
import { Choice, day, Face, ListState, matches, SearchBox, Submit, useShown } from "../_components/parts";
import { errorMessage } from "@/utils/errorMessage";
import { useT } from "@/i18n";

const DAY = 24 * 3600 * 1000;
const FOREVER = "2999-12-31T00:00:00.000Z";
const PLANS = [["keep", "Giữ nguyên"], ["30", "Bật Pro 1 tháng"], ["365", "Bật Pro 1 năm"], ["forever", "Bật Pro không giới hạn"], ["off", "Về gói thường"]] as const;
const untilOf = (plan: string) => plan === "off" ? null : plan === "forever" ? FOREVER : new Date(Date.now() + Number(plan) * DAY).toISOString();
const onPro = (user: AuthUser) => !!user.pro_until && Date.parse(user.pro_until) > Date.now();

const ROLES = [["user", "Người dùng"], ["admin", "Quản trị viên"]] as const;

function UserForm({ user, onClose }: { user?: AuthUser; onClose: () => void }) {
  const t = useT();
  const [form, setForm] = useState({ username: user?.username ?? "", email: user?.email ?? "", password: "", role: "user", major: user?.major ?? "it" });
  const [avatar, setAvatar] = useState<File>();
  const [plan, setPlan] = useState("keep");
  const [savePlan, planning] = useSetPlanMutation();
  const [problem, setProblem] = useState("");
  const [create, creating] = useAdminCreateUserMutation();
  const [update, updating] = useAdminUpdateUserMutation();
  const set = (key: keyof typeof form) => (event: { target: { value: string } }) => setForm((old) => ({ ...old, [key]: event.target.value }));

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    const username = form.username.trim();
    const email = form.email.trim();
    if (!username) return setProblem(t("Tên hiển thị không được để trống"));
    if (!user && !/^\S+@\S+\.\S+$/.test(email)) return setProblem(t("Email chưa đúng"));
    if ((!user || form.password) && form.password.length < 6) return setProblem(t("Mật khẩu cần ít nhất 6 ký tự"));
    setProblem("");
    try {
      if (user) {
        await update({ id: user.id, body: { username, major: form.major, password: form.password || undefined, images: avatar } }).unwrap();
        if (plan !== "keep") await savePlan({ userId: user.id, until: untilOf(plan) }).unwrap();
      } else await create({ ...form, username, email, images: avatar }).unwrap();
      toast.success(user ? t("Đã lưu tài khoản") : t("Đã tạo tài khoản, người dùng đăng nhập được ngay"));
      onClose();
    } catch (error) {
      setProblem(errorMessage(error, t("Chưa lưu được tài khoản")));
    }
  };
  return (
    <Modal title={user ? t("Sửa tài khoản") : t("Thêm tài khoản")} onClose={onClose}>
      <form className="st-form" onSubmit={save} noValidate>
        <label className="st-face">
          <span>{avatar ? <LocalPicture file={avatar} /> : user?.images_url
            // eslint-disable-next-line @next/next/no-img-element
            ? <img src={user.images_url} alt="" /> : form.username.slice(0, 1).toUpperCase()}</span>
          <span className="st-btn st-small"><ImagePlus size={16} />{t("Chọn ảnh đại diện")}</span>
          <input type="file" accept="image/*" onChange={(event) => { const file = event.target.files?.[0]; if (file && okImage(file)) setAvatar(file); event.target.value = ""; }} />
        </label>
        <label className="st-field"><span>{t("Tên hiển thị")}</span><input className="st-input" name="username" maxLength={100} value={form.username} onChange={set("username")} /></label>
        {user ? <div className="st-field"><span>{t("Email đăng nhập")}</span><p>{user.email}</p></div>
          : <label className="st-field"><span>{t("Email đăng nhập")}</span><input className="st-input" type="email" name="email" maxLength={100} autoComplete="off" value={form.email} onChange={set("email")} /></label>}
        <PasswordField label={user ? t("Mật khẩu mới, để trống nếu không đổi") : t("Mật khẩu, từ 6 ký tự")} name="password" autoComplete="new-password" value={form.password} onChange={set("password")} />
        <div className="st-field"><span>{t("Ngành")}</span><Choice label={t("Ngành")} value={form.major} onChange={(major) => setForm((old) => ({ ...old, major: major as AuthUser["major"] }))} options={MAJORS} /></div>
        {user && <div className="st-field"><span>{onPro(user) ? t("Gói Pro, tới {}", user.pro_until === FOREVER ? t("mãi mãi") : day(user.pro_until)) : t("Gói thường")}</span><Choice label={t("Đổi gói")} value={plan} onChange={setPlan} options={PLANS} /></div>}
        {!user && <div className="st-field"><span>{t("Vai trò")}</span><Choice label={t("Vai trò")} value={form.role} onChange={(role) => setForm((old) => ({ ...old, role }))} options={ROLES} /></div>}
        {problem && <p className="st-error" role="alert">{problem}</p>}
        <Submit busy={creating.isLoading || updating.isLoading || planning.isLoading}>{user ? t("Lưu tài khoản") : t("Tạo tài khoản")}</Submit>
      </form>
    </Modal>
  );
}

function Users() {
  const t = useT();
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const { data = [], isLoading, error, refetch } = useGetAllUsersQuery();
  const [query, setQuery] = useState("");
  const [major, setMajor] = useState("");
  const [editing, setEditing] = useState<AuthUser>();
  const role = params.get("role") ?? "";
  const creating = params.get("action") === "new";
  const go = (changes: Record<string, string>) => {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(changes)) if (value) next.set(key, value); else next.delete(key);
    router.replace(`${pathname}${next.size ? `?${next}` : ""}`, { scroll: false });
  };
  const found = data.filter((one) => matches(query, one.username, one.email) && (!role || one.role === role) && (!major || one.major === major));
  const { shown, more } = useShown(found);
  return <>
    <header className="st-between"><h1>{t("Người dùng")}</h1><button type="button" className="st-btn st-main" onClick={() => go({ action: "new" })}><Plus size={18} />{t("Thêm tài khoản")}</button></header>
    <div className="ad-filter">
      <SearchBox label={t("Tìm theo tên hoặc email")} value={query} onChange={setQuery} />
      <Choice label={t("Lọc vai trò")} value={role} onChange={(value) => go({ role: value })} all={t("Mọi vai trò")} options={ROLES} />
      <Choice label={t("Lọc ngành")} value={major} onChange={setMajor} all={t("Mọi ngành")} options={MAJORS} />
    </div>
    <ListState loading={isLoading} error={error} empty={!found.length && t("Không có tài khoản nào khớp")} retry={refetch}>
      <table className="ad-table">
        <thead><tr><th>{t("Tài khoản")}</th><th>{t("Ngành")}</th><th>{t("Vai trò")}</th><th>{t("Ngày tạo")}</th><th><span className="sr-only">{t("Sửa")}</span></th></tr></thead>
        <tbody>{shown.map((one) => (
          <tr key={one.id}>
            <td><span className="ad-who"><Face user={one} /><span><strong>{one.username}{onPro(one) && <span className="ad-pro">Pro</span>}</strong><span className="st-muted">{one.email}</span></span></span></td>
            <td>{t(majorName(one.major))}</td>
            <td>{one.role === "admin" ? <strong>{t("Quản trị viên")}</strong> : t("Người dùng")}</td>
            <td>{day(one.created_at)}</td>
            <td><button type="button" className="st-btn st-icon" aria-label={t("Sửa {}", one.username)} onClick={() => setEditing(one)}><Pencil size={17} /></button></td>
          </tr>
        ))}</tbody>
      </table>
      {more}
    </ListState>
    {creating && <UserForm onClose={() => go({ action: "" })} />}
    {editing && <UserForm user={editing} onClose={() => setEditing(undefined)} />}
  </>;
}

export default function AdminUsersPage() {
  return <Suspense><Users /></Suspense>;
}
