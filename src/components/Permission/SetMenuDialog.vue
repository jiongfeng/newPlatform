<template>
  <el-dialog :visible="visible"
             @close="close"
             width="70%"
             top="5vh">
    <template #title>
      <span class="el-dialog__title">
        用户角色权限设置<span style="color: #909399; font-size: 15px;">({{gpname}})</span>
      </span>
    </template>
    <vxe-table size="mini"
               row-id="id"
               border
               highlight-hover-row
               align="left"
               resizable
               auto-resize
               ref="xTable"
               row-key
               :checkbox-config="{ labelField: 'menunm' }"
               :tree-config="{ children: 'children', accordion: false }"
               :data="tableData"
               v-loading="showModel.loading">
      <vxe-table-column type="checkbox"
                        field="menunm"
                        title="菜单名称"
                        tree-node></vxe-table-column>
      <vxe-table-column field="menukey"
                        title="菜单Url"></vxe-table-column>
      <vxe-table-column field="icon"
                        title="图标"
                        type="html"
                        :formatter="iconFormatter"></vxe-table-column>
      <vxe-table-column field="sort"
                        title="排序"
                        width="50"></vxe-table-column>
      <vxe-table-column field="remark"
                        title="备注"
                        type="html"
                        :formatter="rmkformatter"></vxe-table-column>
      <vxe-table-column field="lasttime"
                        title="最后修改时间"></vxe-table-column>
    </vxe-table>
    <template #footer>
      <el-button type="primary"
                 @click="submitForm('formModel')"
                 :disabled="showModel.loading">保存权限</el-button>
    </template>
  </el-dialog>
</template>

<script>
import XEUtils from "xe-utils";
import { getAllRoutes, getRolesMenu, getRoutes, updateRolesMenu } from "@/api/role";
import store from "@/store";
import router from "@/router";
export default {
  name: "set-menu-dialog",
  props: {
    gpid: {
      type: String,
      default () {
        return "0";
      },
    },
    visible: {
      type: Boolean,
      default () {
        return false;
      },
    },
    gpname: {
      type: String,
      default () {
        return "";
      },
    },
  },
  watch: {
    async visible (value, oldVal) {
      if (value) {
        // 模态框显示
        await this.$nextTick();
        await this.getMenuLst4Gp(this.gpid);
      }
    },
  },
  data () {
    return {
      tableData: [], // 嵌套树格式的内容
      tableList: [], // 列表格式的内容 不用于显示
      showModel: {
        loading: false,
      },
    };
  },
  mounted () {
    this.getMenuList();
  },
  methods: {
    // 关闭弹窗事件
    close () {
      this.$emit("update:visible", false);
    },
    // 提交表单
    async submitForm () {
      this.showModel.loading = true;
      let idRows = this.$refs.xTable.getCheckboxRecords();
      if (idRows.length < 1) {
        this.$message.error("请至少选择一项权限");
        this.showModel.loading = false;
        return;
      }

      // 把父节点加进去
      let idList = [...idRows];
      idRows.forEach((value) => {
        if (
          this.tableList.find((x) => x.menuid == value.pmenuid) &&
          !idList.find((x) => x.menuid == value.pmenuid)
        ) {
          idList.push({ menuid: value.pmenuid });
        }
      });
      const idListStr = idList.map((value) => value.menuid).join(",");
      // 请求
      const res = await updateRolesMenu(this.gpid, idListStr)
      if (res.rspcode !== "00000") {
        this.showModel.loading = false;
        return;
      }
      this.$store.dispatch('tagsView/delAllViews', null)
      this.$message.success("保存成功");
      await this.getMenu()
      this.$emit("update:visible", false);
      this.$emit("get-data");
      this.showModel.loading = false;
    },
    // 获取权限列表
    async getMenuList () {
      this.showModel.loading = true;
      const res = await getAllRoutes()
      if (res.rspcode !== "00000") {
        this.showModel.loading = false;
        return;
      }
      this.tableList = res.list;
      let data = res.list
      for (let i = 0; i < data.length; i++) {
        data[i].sort = Number(data[i].sort)
      }
      this.tableData = XEUtils.toArrayTree(data, {
        key: "menuid",
        parentKey: "pmenuid",
        children: "children",
        sortKey: "sort",
      });
      this.showModel.loading = false;
    },
    // 获取用户角色的权限
    async getMenuLst4Gp (gpid) {
      this.showModel.loading = true;
      const res = await getRolesMenu(gpid)
      if (res.rspcode !== "00000") {
        this.showModel.loading = false;
        return;
      }
      this.$refs.xTable.clearCheckboxRow();
      let idList = res.list.map((value) => value.menuid);
      let allList = XEUtils.toTreeArray(this.tableData);
      let list = allList
        .filter((value) => idList.indexOf(value.menuid) != -1)
        .filter((value) => value.children == ""); // 只留下子节点
      this.$refs.xTable.setCheckboxRow(list, true);
      this.showModel.loading = false;
    },
    // 获取当前用户的目录
    async getMenu () {
      const accessRoutes = await store.dispatch('permission/generateRoutes', null)
      router.addRoutes(accessRoutes)
      // this.$store.commit("setMenuAsideSubmenuList", submenuList);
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
>>> .el-dialog__body {
  padding-top: 0;
  padding-bottom: 0;
}
</style>
