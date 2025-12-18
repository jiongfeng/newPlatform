import { deepClone, paging } from "@/utils";
import XEUtils from "xe-utils";
export default {
    install(Vue) {
        // 前端分页表格 排序
        Vue.prototype.$tableSort = (order, property, allTableData, columns, searchVal, currentPage, pageSize) => {
            // 排序
            const tmpAllData = deepClone(
                allTableData.slice().sort((a, b) => {
                    if (order == "asc") {
                        return a[property].localeCompare(b[property]);
                    } else {
                        return b[property].localeCompare(a[property]);
                    }
                })
            );

            // 搜索
            let filterTableData = [];

            const filterName = XEUtils.toValueString(searchVal).trim().toLowerCase();
            if (filterName) {
                const searchProps = columns.filter((v) => v.visible !== false && v.property).map((v) => v.property);
                filterTableData = tmpAllData.filter((item) =>
                    searchProps.some((key) => XEUtils.toValueString(item[key]).toLowerCase().indexOf(filterName) > -1)
                );
            } else {
                filterTableData = tmpAllData;
            }

            // 分页
            const sortedData = paging(currentPage, pageSize, filterTableData).data;
            return sortedData;
        };

        // 前端分页表格 查询
        Vue.prototype.$searchEvent = (allTableData, columns, searchVal) => {
            const filterName = XEUtils.toValueString(searchVal).trim().toLowerCase();

            let filterTableData = [];
            if (filterName) {
                const searchProps = columns.filter((v) => v.visible !== false && v.property).map((v) => v.property);
                filterTableData = allTableData.filter((item) =>
                    searchProps.some((key) => XEUtils.toValueString(item[key]).toLowerCase().indexOf(filterName) > -1)
                );
            } else {
                filterTableData = allTableData;
            }

            return filterTableData;
        
        };
    },
};
