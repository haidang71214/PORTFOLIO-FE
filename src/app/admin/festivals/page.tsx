"use client";

import { useState } from "react";
import { Eye } from "lucide-react";
import { toast } from "sonner";
import { choiceOf, dateOf, FESTIVALS, nextTime, vnDay, type FestivalChoice, type FestivalChoices, type FestivalId } from "@/festival/dates";
import { useGetFestivalsQuery, useSetFestivalMutation } from "@/store/queries/site";
import { ListState, Submit } from "../_components/parts";
import { errorMessage } from "@/utils/errorMessage";
import { useT } from "@/i18n";

const short = (day: number) => {
  const date = dateOf(day);
  return `${date.getUTCDate()}/${date.getUTCMonth() + 1}/${date.getUTCFullYear()}`;
};

function FestivalForm({ id, name, saved }: { id: FestivalId; name: string; saved: FestivalChoices }) {
  const t = useT();
  const [choice, setChoice] = useState<FestivalChoice>(() => choiceOf(id, saved));
  const [save, { isLoading }] = useSetFestivalMutation();
  const time = nextTime(id, { [id]: choice }, Date.now());
  const running = choice.enabled && time.from <= vnDay(Date.now());
  const pick = (key: "before" | "days", label: string, options: number[]) => (
    <label className="st-field"><span>{label}</span>
      <select className="st-input" name={key} value={choice[key]} onChange={(event) => setChoice({ ...choice, [key]: Number(event.target.value) })}>
        {options.map((value) => <option key={value} value={value}>{value === 0 ? t("Đúng ngày lễ") : t("{} ngày", value)}</option>)}
      </select>
    </label>
  );
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      await save({ id, choice }).unwrap();
      toast.success(t("Đã lưu, web đổi theo sau chừng một phút"));
    } catch (error) {
      toast.error(errorMessage(error, t("Chưa lưu được, bạn thử lại nhé")));
    }
  };
  return (
    <form className="ad-festival" onSubmit={submit}>
      <div className="st-between">
        <div><h2>{t(name)}</h2><p className="st-muted">{!choice.enabled ? t("Đang tắt, web giữ giao diện thường") : running ? t("Đang hiện, tới hết ngày {}", short(time.to)) : t("Tự hiện từ {} tới hết {}", short(time.from), short(time.to))}</p></div>
        <a className="st-btn st-small" href={`/?le-hoi=${id}`} target="_blank" rel="noreferrer"><Eye size={16} />{t("Xem thử")}</a>
      </div>
      <label className="ad-check"><input type="checkbox" checked={choice.enabled} onChange={(event) => setChoice({ ...choice, enabled: event.target.checked })} /><span>{t("Tự bật khi tới ngày")}</span></label>
      <div className="ad-two">
        {pick("before", t("Bắt đầu trước ngày lễ"), [0, 1, 2, 3, 5, 7, 14])}
        {pick("days", t("Kéo dài"), [1, 2, 3, 4, 5, 7, 10, 15])}
      </div>
      <Submit busy={isLoading}>{t("Lưu")}</Submit>
    </form>
  );
}

export default function AdminFestivalsPage() {
  const t = useT();
  const { data, isLoading, error, refetch } = useGetFestivalsQuery();
  return <>
    <header><h1>{t("Dịp lễ")}</h1><p className="st-lead">{t("Tới ngày lễ, web tự khoác áo mới rồi tự trở lại như cũ, theo giờ Việt Nam. Portfolio của người dùng chỉ đổi khi họ tự bật.")}</p></header>
    <ListState loading={isLoading} error={error} empty={false} retry={refetch}>
      {data && FESTIVALS.map((item) => <FestivalForm key={item.id} id={item.id} name={item.name} saved={data} />)}
    </ListState>
  </>;
}
