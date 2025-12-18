<template>
  <div style="padding: 4px 20px 20px">
    <vxe-toolbar :custom="{ immediate: true }"
                 ref="xToolbar"
                 :refresh="{ query: getData }">
      <template v-slot:buttons>
        <el-button type="primary"
                   size="mini"
                   icon="fa fa-plus"
                   @click="newRootInfo">
          新增根节点</el-button>
      </template>
    </vxe-toolbar>
    <vxe-table size="mini"
               row-id="id"
               border
               highlight-hover-row
               align="left"
               resizable
               auto-resize
               ref="xTable"
               row-key
               empty-text="暂无数据"
               :tree-config="{ children: 'children', accordion: false }"
               :data="tableData"
               @cell-dblclick="cellDBLClickEvent"
               v-loading="loading">
      <vxe-table-column v-for="(column, index) in menuList"
                        :key="index"
                        v-bind="column">
        <template v-slot="{ row }"
                  v-if="column.field == 'edit'">
          <vxe-button type="text"
                      icon="el-icon-circle-plus-outline"
                      @click="addMenu(row)"
                      title="新增子菜单"
                      style="font-size: 14px; color: #409eff"
                      v-if="showAddMenu(row)"></vxe-button>
          <vxe-button type="text"
                      icon="el-icon-delete"
                      @click="delMenu(row)"
                      title="删除该菜单"
                      style="font-size: 14px; color: #f56c6c"
                      v-if="showDelMenu(row)"></vxe-button> </template></vxe-table-column>
    </vxe-table>
    <menu-dialog ref="menuDialog"
                 @get-data="getData"
                 :visible.sync="dialogVisible"
                 :menuid="dialogId"
                 :pmenuid="dialogPId"></menu-dialog>
  </div>
</template>

<script>
import XEUtils from "xe-utils";
import MenuDialog from "./components/MenuDialog";
import { delMenu, getAllRoutes } from "@/api/role";
// import { getRoutes } from "@/api/role"; 疑似没在使用 add by zhy 20230814
// import { generateMyRoutes } from "@/utils/menu"; 疑似没在使用 add by zhy 20230814
import store from "@/store";
import router from "@/router";
export default {
  name: "menu",
  components: { MenuDialog },
  data () {
    let that = this;
    return {
      tableData: [],
      loading: false,
      menuList: [
        { field: "menuid", title: "菜单id", visible: false },
        { field: "menunm", title: "菜单名称", "tree-node": true },
        { field: "edit", title: "操作", width: 120 },
        { field: "menukey", title: "菜单变量" },
        { field: "sort", title: "排序", width: 50 },
        {
          field: "remark",
          title: "备注",
          type: "html",
          formatter: that.rmkformatter
        },
        { field: "lasttime", title: "最后修改时间" },
      ],
      dialogId: "",
      dialogPId: "",
      dialogVisible: false,
    };
  },
  computed: {
    // 是否显示“添加子菜单”按钮
    showAddMenu () {
      return (row) => row.pmenuid === "";
    },
    // 是否显示“删除该菜单”按钮
    showDelMenu () {
      return (row) => row.children.length === 0;
    },
  },
  mounted () {
    this.getData();
  },
  methods: {
    // 表格获取数据
    async getData () {
      this.loading = true;
      // 记录展开状态
      const treeExpandRecords = this.$refs.xTable.getTreeExpandRecords();
      const res = await getAllRoutes();
      if (res.rspcode !== "00000") {
        this.loading = false;
        return;
      }
      let data = res.list.filter((item) => {
        return item.menutype == '0';
      });
      for (let i = 0; i < data.length; i++) {
        data[i].sort = Number(data[i].sort);
      }
      this.tableData = XEUtils.toArrayTree(data, {
        key: "menuid",
        parentKey: "pmenuid",
        children: "children",
        sortKey: "sort",
      });
      // 显示展开状态
      await this.$nextTick();
      const idList = treeExpandRecords.map((value) => value.menuid);
      const list = res.list.filter(
        (value) => idList.indexOf(value.menuid) != -1
      );
      if (this.$refs.xTable) {
        this.$refs.xTable.setTreeExpand(list, true);
      }
      this.loading = false;
    },
    // 新增根节点
    newRootInfo () {
      this.dialogId = "0";
      this.dialogPId = "";
      this.dialogVisible = true;
    },
    // 编辑菜单
    cellDBLClickEvent ({ row }) {
      this.dialogId = row.menuid;
      this.dialogPId = row.pmenuid;
      this.dialogVisible = true;
    },
    // 新增子节点
    addMenu (row) {
      this.dialogId = "0";
      this.dialogPId = row.menuid;
      this.dialogVisible = true;
    },
    // 删除菜单
    async delMenu (row) {
      const confirm = await this.$confirm(
        `确认删除"${row.menunm}"吗？`,
        "提示",
        {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }
      ).catch((e) => { });
      if (!confirm) return;
      // const res = await this.$request({
      //   type: "POST",
      //   url: "/Menu/delMenu",
      //   params: { menuid: row.menuid },
      // });
      const res = await delMenu({ menuid: row.menuid });
      if (res.rspcode === "00000") {
        this.$message.success("删除菜单成功");
        await this.getData();
        await this.getMenu();
      }
      // else {
      //   /* 弹出框提示错误 */
      //   this.$message.error(res.rspmsg);
      // }
    },
    // 获取当前用户的目录
    async getMenu () {
      const accessRoutes = await store.dispatch(
        "permission/generateRoutes",
        null
      );
      router.addRoutes(accessRoutes);
    },
    // 单元格格式化 icon
    iconFormatter ({ cellValue, row, column }) {
      if (cellValue)
        return `<span class="${cellValue}" title="${cellValue}"></span>`;
      return '<span style="color: #C0C4CC;">无</span>';
    },
    // 单元格格式化 remark
    rmkformatter ({ cellValue, row, column }) {
      if (cellValue) return cellValue;
      return '<span style="color: #C0C4CC;">无</span>';
    },
  },
};
</script>

<style scoped>
.zpsButton span {
  display: none;
}

.zpsButton:hover span {
  display: inline;
}

.leftArea {
  margin: 10px;
}

>>> .row--current {
  background-color: rgb(250, 236, 216) !important;
}
</style>
