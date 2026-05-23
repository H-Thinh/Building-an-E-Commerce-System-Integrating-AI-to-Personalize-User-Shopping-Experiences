import { IoMdAdd } from "react-icons/io";
import { MdInventory2, MdLocalShipping } from "react-icons/md";

import Button from "../../components/common/Button";
import HeaderPage from "../../components/common/Header";

import { useEffect, useState } from "react";

import OrderOrProductForm from "../../components/status/OrderOrProductForm";
import OrderOrProductList from "../../components/status/OrderOrProductList";
import { StatusType } from "../../types/StatusType";
import { getAllOrderStatus, getAllProductStatus } from "../../api/statusApi";
import { useToast } from "../../hook/useToast";

function StatusPage() {
  const { showToast } = useToast();

  const [activeTypeStatus, setActiveTypeStatus] = useState<"product" | "order">(
    "product",
  );

  const [isOpenModal, setIsOpenModal] = useState(false);

  const [dataStatuses, setDataStatuses] = useState<StatusType[]>([]);

  const getDataProductOrOrderStatus = async () => {
    try {
      if (activeTypeStatus === "order") {
        const resOrders = await getAllOrderStatus();
        setDataStatuses(resOrders.data);
      } else {
        const resProducts = await getAllProductStatus();
        setDataStatuses(resProducts.data);
      }
    } catch (error: any) {
      showToast(error.response?.data?.message || "Lỗi", "error");
    }
  };

  useEffect(() => {
    getDataProductOrOrderStatus();
  }, [activeTypeStatus]);

  return (
    <>
      <HeaderPage
        content="Quản lý Trạng thái"
        title="Quản trị tập trung các loại trạng thái cho Sản phẩm và Đơn hàng."
        component={
          <Button
            title="Thêm trạng thái mới"
            onClick={() => {
              setIsOpenModal(true);
            }}
            icon={<IoMdAdd size={18} />}
          />
        }
      />
      <div className="flex border-b border-slate-200 dark:border-slate-800 mt-2">
        <button
          onClick={() => setActiveTypeStatus("product")}
          className={`px-6 py-3 border-b-2 ${activeTypeStatus === "product" ? "border-primary text-slate-900 dark:text-white font-bold" : "border-transparent text-slate-500 dark:text-slate-400 font-medium hover:text-slate-700 dark:hover:text-slate-300"} text-sm flex items-center gap-2 transition-colors`}
        >
          <MdInventory2 className="text-xl" />
          Trạng thái Sản phẩm
        </button>
        <button
          onClick={() => setActiveTypeStatus("order")}
          className={`px-6 py-3 border-b-2 ${activeTypeStatus === "order" ? "border-primary text-slate-900 dark:text-white font-bold" : "border-transparent text-slate-500 dark:text-slate-400 font-medium hover:text-slate-700 dark:hover:text-slate-300"}  text-sm flex items-center gap-2 transition-colors`}
        >
          <MdLocalShipping className="text-xl" />
          Trạng thái Đơn hàng
        </button>
      </div>
      <OrderOrProductList dataStatuses={dataStatuses} />
      <OrderOrProductForm
      getDataProductOrOrderStatus={getDataProductOrOrderStatus}
        activeTypeStatus={activeTypeStatus}
        isOpenModal={isOpenModal}
        setIsOpenModal={setIsOpenModal}
      />
    </>
  );
}

export default StatusPage;
