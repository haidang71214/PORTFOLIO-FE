"use client";

import { useState } from "react";
import Link from "next/link";
import { ImagePlus, Loader2 } from "@/components/site/icons";
import { toast } from "sonner";
import { LocalPicture, okImage } from "@/components/site/LocalPicture";
import { MAJORS } from "@/constants/majors";
import { useAuthModal } from "@/context/AuthModalContext";
import { useGetMeQuery, useUpdateMeMutation } from "@/store/queries/auth";
import type { AuthUser } from "@/types";
import { PasswordField } from "../auth/_components/fields";
import { errorMessage } from "@/utils/errorMessage";

function AccountForm({ user }: { user: AuthUser }) {
  const [username, setUsername] = useState(user.username);
  const [major, setMajor] = useState<string>(user.major ?? "other");
  const [password, setPassword] = useState("");
  const [avatar, setAvatar] = useState<File>();
  const [problem, setProblem] = useState("");
  const [update, { isLoading }] = useUpdateMeMutation();

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!username.trim()) return setProblem("Tên hiển thị không được để trống");
    if (password && password.length < 6) return setProblem("Mật khẩu mới cần ít nhất 6 ký tự");
    setProblem("");
    try {
      await update({ username: username.trim(), major: major as AuthUser["major"], ...(password && { password }), ...(avatar && { images: avatar }) }).unwrap();
      setPassword("");
      setAvatar(undefined);
      toast.success("Đã lưu tài khoản");
    } catch (error) {
      setProblem(errorMessage(error, "Chưa lưu được tài khoản"));
    }
  };
  return (
    <form className="st-form st-account" onSubmit={save} noValidate>
      <label className="st-face">
        <span>{avatar ? <LocalPicture file={avatar} /> : user.images_url
          // eslint-disable-next-line @next/next/no-img-element
          ? <img src={user.images_url} alt="" /> : username.slice(0, 1).toUpperCase()}</span>
        <span className="st-btn st-small"><ImagePlus size={16} />Đổi ảnh đại diện</span>
        <input type="file" name="avatar" accept="image/*" onChange={(event) => { const file = event.target.files?.[0]; if (file && okImage(file)) setAvatar(file); event.target.value = ""; }} />
      </label>
      <label className="st-field"><span>Tên hiển thị</span><input className="st-input" name="username" maxLength={100} autoComplete="name" value={username} onChange={(event) => setUsername(event.target.value)} /></label>
      <div className="st-field"><span>Email đăng nhập</span><p>{user.email}</p></div>
      <label className="st-field"><span>Ngành</span><select className="st-input" name="major" value={major} onChange={(event) => setMajor(event.target.value)}>{MAJORS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
      <PasswordField label="Mật khẩu mới, để trống nếu không đổi" name="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} />
      {problem && <p className="st-error" role="alert">{problem}</p>}
      <button className="st-btn st-main" disabled={isLoading}>{isLoading && <Loader2 size={17} className="st-spin" />}{isLoading ? "Đang lưu" : "Lưu tài khoản"}</button>
    </form>
  );
}

export default function AccountPage() {
  const { data: user, isLoading } = useGetMeQuery();
  const { openLogin } = useAuthModal();
  return (
    <div className="st"><div className="st-wrap st-page">
      {user ? <>
        <header><h1>Tài khoản</h1><p className="st-lead">Tên và ảnh ở đây cũng hiện trên portfolio. Phần giới thiệu, kỹ năng nằm ở <Link className="st-link" href="/manager/portfolio">Dữ liệu hồ sơ</Link>.</p></header>
        <AccountForm key={user.id} user={user} />
      </> : isLoading ? <p role="status">Đang mở tài khoản</p>
        : <div className="st-empty"><h1>Đăng nhập để xem tài khoản</h1><button type="button" className="st-btn st-main" onClick={openLogin}>Đăng nhập</button></div>}
    </div></div>
  );
}
