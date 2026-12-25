"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useGetAddressQuery, useSetAddressMutation } from "@/store/queries/site";
import { ListState, Submit } from "../_components/parts";
import { errorMessage } from "@/utils/errorMessage";
import { isLocal } from "@/utils/siteAddress";
import { useT } from "@/i18n";

function AddressForm({ saved }: { saved: string }) {
  const t = useT();
  const [address, setAddress] = useState(saved);
  const [save, { isLoading }] = useSetAddressMutation();
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      setAddress((await save(address.trim()).unwrap()).address);
      toast.success(t("Đã lưu địa chỉ web"));
    } catch (error) {
      toast.error(errorMessage(error, t("Chưa lưu được, bạn thử lại nhé")));
    }
  };
  return (
    <form className="ad-festival" onSubmit={submit}>
      <label className="st-field"><span>{t("Địa chỉ người ngoài gõ để mở web")}</span>
        <input className="st-input" name="address" type="url" inputMode="url" placeholder="https://tenmien.com" value={address} onChange={(event) => setAddress(event.target.value)} />
        <span className="st-muted">{t("Để trống thì link và mã QR dùng địa chỉ mà người dùng đang mở.")}</span></label>
      {isLocal(address) && <p className="st-muted" role="status">{t("Địa chỉ này chỉ mở được trên máy hoặc mạng nhà bạn, người khác sẽ không vào được.")}</p>}
      <Submit busy={isLoading}>{t("Lưu")}</Submit>
    </form>
  );
}

export default function AdminAddressPage() {
  const t = useT();
  const { data, isLoading, error, refetch } = useGetAddressQuery();
  return <>
    <header><h1>{t("Địa chỉ web")}</h1><p className="st-lead">{t("Link portfolio, mã QR và bản PDF đều dùng địa chỉ này. Điền sau khi web đã lên mạng.")}</p></header>
    <ListState loading={isLoading} error={error} empty={false} retry={refetch}>{data !== undefined && <AddressForm saved={data} />}</ListState>
  </>;
}
