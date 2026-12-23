import Swal, { type SweetAlertResult } from "sweetalert2";

const BRAND_COLORS = {
  confirm: "#ff9c00",
  confirmText: "#0f1f14",
  cancel: "#1a2d1f",
  danger: "#dc2626",
  background: "#ffffff",
  color: "#0f1f14",
};

export function swalSuccess(title: string, text?: string) {
  return Swal.fire({
    icon: "success",
    title,
    text,
    confirmButtonText: "OK",
    confirmButtonColor: BRAND_COLORS.confirm,
    background: BRAND_COLORS.background,
    color: BRAND_COLORS.color,
    customClass: {
      confirmButton: "!text-[#0f1f14] !font-semibold !rounded-full !px-6",
      popup: "!rounded-2xl",
    },
  });
}

export function swalError(title: string, text?: string) {
  return Swal.fire({
    icon: "error",
    title,
    text,
    confirmButtonText: "OK",
    confirmButtonColor: BRAND_COLORS.cancel,
    background: BRAND_COLORS.background,
    color: BRAND_COLORS.color,
    customClass: {
      confirmButton: "!text-white !font-semibold !rounded-full !px-6",
      popup: "!rounded-2xl",
    },
  });
}

export function swalInfo(title: string, text?: string) {
  return Swal.fire({
    icon: "info",
    title,
    text,
    confirmButtonText: "OK",
    confirmButtonColor: BRAND_COLORS.confirm,
    background: BRAND_COLORS.background,
    color: BRAND_COLORS.color,
    customClass: {
      confirmButton: "!text-[#0f1f14] !font-semibold !rounded-full !px-6",
      popup: "!rounded-2xl",
    },
  });
}

export async function swalConfirm(
  title: string,
  text?: string,
  confirmButtonText = "Yes, Confirm"
): Promise<boolean> {
  const result: SweetAlertResult = await Swal.fire({
    icon: "warning",
    title,
    text,
    showCancelButton: true,
    confirmButtonText,
    cancelButtonText: "Cancel",
    confirmButtonColor: BRAND_COLORS.danger,
    cancelButtonColor: BRAND_COLORS.cancel,
    background: BRAND_COLORS.background,
    color: BRAND_COLORS.color,
    reverseButtons: true,
    customClass: {
      confirmButton: "!font-semibold !rounded-full !px-5",
      cancelButton: "!font-semibold !rounded-full !px-5",
      popup: "!rounded-2xl",
    },
  });
  return result.isConfirmed;
}

export async function swalPrompt(
  title: string,
  inputPlaceholder = "",
  inputValue = ""
): Promise<string | null> {
  const result = await Swal.fire<string>({
    title,
    input: "text",
    inputPlaceholder,
    inputValue,
    showCancelButton: true,
    confirmButtonText: "Confirm",
    cancelButtonText: "Cancel",
    confirmButtonColor: BRAND_COLORS.confirm,
    cancelButtonColor: BRAND_COLORS.cancel,
    background: BRAND_COLORS.background,
    color: BRAND_COLORS.color,
    inputValidator: (val) => {
      if (!val || !val.trim()) return "Please enter a valid value.";
      return null;
    },
    customClass: {
      confirmButton: "!text-[#0f1f14] !font-semibold !rounded-full !px-5",
      cancelButton: "!font-semibold !rounded-full !px-5",
      popup: "!rounded-2xl",
    },
  });
  return result.isConfirmed && result.value ? result.value.trim() : null;
}
