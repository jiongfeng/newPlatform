<template>
  <div style="padding: 4px 20px 20px">
    <el-row>
      <el-col :span="6">
        <div class="leftArea">
          <vxe-table size="mini"
                     row-id="id"
                     border
                     highlight-hover-row
                     align="left"
                     resizable
                     auto-resize
                     ref="xTable"
                     row-key
                     max-height="625px"
                     empty-text="暂无数据"
                     :tree-config="{ children: 'children', accordion: false }"
                     :data="gpTableData"
                     @cell-click="currentChangeGpTable"
                     v-loading="gploading"
                     highlight-current-row>
            <vxe-table-column field="menunm"
                              title="菜单 （点击菜单，右侧表格控制该菜单功能）"
                              tree-node></vxe-table-column>
          </vxe-table>
        </div>
      </el-col>

      <el-col :span="18">
        <div style="padding-top: 5px; padding-bottom: 5px">
          <el-button type="primary"
                     size="mini"
                     @click="savePower"
                     icon="el-icon-s-claim"
                     :loading="savePowerLoading"
                     :disabled="saveDisabled"
                     :title="saveTitle">
            保存权限</el-button>

          <el-button size="mini"
                     icon="fa fa-plus"
                     @click="addInfo">
            新增根节点</el-button>
        </div>
        <div>
          <vxe-table size="mini"
                     row-id="id"
                     border
                     highlight-hover-row
                     align="left"
                     resizable
                     auto-resize
                     ref="xTable2"
                     row-key
                     max-height="600px"
                     :checkbox-config="{
              labelField: 'checkbox',
              checkMethod: checkMethod,
            }"
                     :tree-config="{ children: 'children', accordion: false }"
                     :data="tableData"
                     @cell-dblclick="editfunc"
                     v-loading="funcloading">
            <vxe-table-column v-for="(column, index) in tableColumnList"
                              :key="index"
                              v-bind="column">
              <template v-slot="{ row }"
                        v-if="column.field == 'edit'">
                <vxe-button type="text"
                            icon="el-icon-circle-plus-outline"
                            style="color: #409eff; font-size: 16px"
                            title="新增子功能"
                            @click="addFunc(row)"></vxe-button>
                <vxe-button type="text"
                            icon="el-icon-delete"
                            style="color: #f56c6c; font-size: 16px"
                            title="删除该功能"
                            @click="delFunc(row)"
                            v-show="showDelMenu(row)"></vxe-button>
              </template>
            </vxe-table-column>
          </vxe-table>
        </div>
      </el-col>
    </el-row>
    <func-dialog ref="funcDialog"
                 @get-data="getMenuPower"
                 :id="funcFormDialogId"
                 :pfuncid="funcFormDialogPfuncId"
                 :pfuncname="funcFormDialogPfuncName"
                 :visible.sync="funcFormVisible"></func-dialog>
  </div>
</template>
  
  <script>
import XEUtils from "xe-utils";
import FuncDialog from "./components/FuncDialog";
import {
  getAllGruntsList,
  getGrantGroupInfo,
  delGrantFunc,
  saveGrantPower,
} from "@/api/grant";
// import {
//   getGrantGroupList,
// } from "@/api/grant"; //疑似没在使用 add by zhy 20230814
import { getAllRoutes } from "@/api/role";

export default {
  name: "function",
  components: { FuncDialog },
  data () {
    return {
      gpTableData: [], // 菜单表格
      gpSelectData: [], // 菜单选中数据
      gploading: false,

      tableData: [], // 功能表格
      tableColumnList: [
        // 表头数据
        { field: "checkbox", type: "checkbox", width: "40", align: "center" },
        { field: "funcname", title: "功能名称", "tree-node": true },
        { field: "edit", title: "操作", width: "100" },
        { field: "funcurl", title: "功能url" },
        { field: "remark", title: "备注" },
      ],

      funcFormVisible: false,
      funcFormDialogId: "",
      funcFormDialogPfuncId: "",
      funcFormDialogPfuncName: "",
      funcloading: false,

      savePowerLoading: false,
    };
  },
  computed: {
    // 是否disabled保存权限按钮
    saveDisabled () {
      return this.gpSelectData.length == 0;
    },
    // 保存权限按钮的title
    saveTitle () {
      if (this.saveDisabled) {
        return "请点击左侧菜单";
      } else {
        return "保存左侧选中菜单的功能权限";
      }
    },
    // 是否显示“删除该菜单”按钮
    showDelMenu () {
      return (row) => row.children.length === 0;
    },
  },
  mounted () {
    this.getGrantGplist();
    this.getMenuPower();
  },
  methods: {
    /* 获取菜单 */
    async getGrantGplist () {
      this.gploading = true;
      const res = await getAllRoutes();
      if (res.rspcode !== "00000") {
        this.loading = false;
        return;
      }
      let data = res.list;
      for (let i = 0; i < data.length; i++) {
        data[i].sort = Number(data[i].sort);
      }
      this.gpTableData = XEUtils.toArrayTree(data, {
        key: "menuid",
        parentKey: "pmenuid",
        children: "children",
        sortKey: "sort",
      });
      this.gploading = false;
    },
    //获取系统权限菜单
    async getMenuPower () {
      this.funcloading = true;
      // 记录展开状态
      const treeExpandRecords = this.$refs.xTable2.getTreeExpandRecords();
      const res = await getAllGruntsList({ functype: "2", fmenu: "0" });
      if (res.rspcode !== "00000") {
        this.funcloading = false;
        return;
      }
      this.tableData = XEUtils.toArrayTree(res.list, {
        key: "funcid",
        parentKey: "pfuncid",
        children: "children",
        sortKey: "sort",
      });
      // 显示展开状态
      await this.$nextTick();
      let idList = treeExpandRecords.map((value) => value.funcid);
      let list = res.list.filter((value) => idList.indexOf(value.funcid) != -1);
      if (list.length > 0) {
        this.$refs.xTable2.setTreeExpand(list, true);
      }
      this.funcloading = false;
    },
    // 菜单选中事件
    async currentChangeGpTable (obj) {
      // 如果菜单有子菜单，则不能选中
      if (obj.row.children.length != 0) {
        // 不能选中
        this.$refs.xTable.clearCurrentRow();
        this.$refs.xTable2.clearCheckboxRow();
        this.$refs.xTable2.setCheckboxRow([], true);
        this.gpSelectData = [];
        return;
      }

      this.funcloading = true;
      this.gpSelectData = [obj.row];
      const res = await getGrantGroupInfo({
        grntgpid: this.gpSelectData[0].menuid,
      });
      if (res.rspcode === "00000") {
        this.$refs.xTable2.clearCheckboxRow();
        let idList = res.list.map((value) => value.funcid);
        let allList = XEUtils.toTreeArray(this.tableData);
        let list = allList
          .filter((value) => idList.indexOf(value.funcid) != -1)
          .filter((value) => value.children == ""); // 只留下子节点
        this.$refs.xTable2.setCheckboxRow(list, true);
      } else {
        /* 弹出框提示错误 */
        // this.$message.error(res.rspmsg);
        this.funcloading = false;
        return;
      }
      this.funcloading = false;
    },
    //保存权限
    async savePower () {
      this.savePowerLoading = true;
      let data = this.gpSelectData;
      if (data.length < 1) {
        this.$message.error("未选择需要更新权限的菜单！");
        this.savePowerLoading = false;
        return;
      }
      let idRows = this.$refs.xTable2.getCheckboxRecords();
      if (idRows.length < 1) {
        this.$message.error("请至少选择一项权限");
        this.savePowerLoading = false;
        return;
      }
      let idList = idRows.map((value) => value.funcid).join(",");
      const res = await saveGrantPower({
        grntgpid: data[0].menuid,
        grntidlist: idList,
      });
      if (res.rspcode === "00000") {
        this.$message.success("保存成功");
      } else {
        /* 弹出框提示错误 */
        // this.$message.error(res.rspmsg);
        this.savePowerLoading = false;
        return;
      }
      this.savePowerLoading = false;
    },
    //新增根节点弹窗
    addInfo () {
      this.funcFormDialogId = "0";
      this.funcFormDialogPfuncId = "";
      this.funcFormDialogPfuncName = "";
      this.funcFormVisible = true;
    },
    // 增加节点
    addFunc (row) {
      this.funcFormDialogId = "0";
      this.funcFormDialogPfuncId = row.funcid;
      this.funcFormDialogPfuncName = row.funcname;
      this.funcFormVisible = true;
    },
    //删除节点
    async delFunc (row) {
      const confirm = await this.$confirm(
        `确认删除"${row.funcname}"吗？`,
        "提示",
        {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }
      ).catch((e) => { });
      if (!confirm) return;
      const res = await delGrantFunc({ funcid: row.funcid });
      if (res.rspcode === "00000") {
        this.$message.success("删除节点成功");
        this.getMenuPower();
      }
    },
    //编辑节点
    editfunc ({ row }) {
      this.funcFormDialogId = row.funcid;
      this.funcFormDialogPfuncId = row.pfuncid;
      this.funcFormDialogPfuncName = "";
      this.funcFormVisible = true;
    },
    // 判断多选框是否disabled
    checkMethod ({ row }) {
      return this.gpSelectData.length > 0;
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
  