<template>
  <div class="app-container">
    <el-form id="searchform" label-width="80px">
      <el-row>
        <el-col :span="8">
          <el-form-item label="归属机构：" class="sendentpno">
            <!-- <el-select v-model="searchform.entpno"
                       style="width:70%"
                       class="custom-select"
                       disabled
                       size="mini"
                       placeholder="">
              <template #prefix>
                <i class="el-input__icon el-icon-search"
                   style="cursor: pointer;float: right;"
                   @click="handleinstitutionClick"></i>
              </template>
            </el-select> -->

            <treeselect
              :options="datalist"
              :normalizer="normalizer"
              style="font-size: 12px; width: 70%"
              placeholder="请选择发送机构"
              noChildrenText="没有数据了"
              noOptionsText="没有数据"
              noResultsText="没有搜索结果"
              v-model="searchform.entpno"
            />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="简称：" prop="addrname">
            <el-input
              v-model="searchform.addrname"
              size="mini"
              style="width: 70%"
            ></el-input>
          </el-form-item>
        </el-col>

        <el-col :span="8">
          <el-form-item label="共享标志：" prop="fshare">
            <el-select
              v-model="searchform.fshare"
              filterable
              clearable
              size="mini"
              style="width: 70%"
            >
              <el-option
                size="small"
                v-for="item in fshareOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              >
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <vxe-toolbar
      :custom="{ immediate: true }"
      ref="xToolbar"
      :refresh="{ query: getDataFirstPage }"
    >
      <template v-slot:buttons>
        <el-button
          type="primary"
          size="mini"
          icon="fa fa-search"
          @click="getDataFirstPage"
        >
          搜索
        </el-button>
        <el-button
          type="primary"
          size="mini"
          icon="fa fa-plus"
          @click="addUser"
        >
          新增
        </el-button>
        <el-button type="primary" size="mini" icon="fa fa-edit" @click="detail">
          详情
        </el-button>
        <el-button
          type="danger"
          size="mini"
          icon="fa fa-trash-o"
          :disabled="delDisable"
          :title="delTitle"
          @click="del"
        >
          删除
        </el-button>
      </template>
    </vxe-toolbar>
    <div>
      <vxe-table
        highlight-hover-row
        size="mini"
        border
        row-key
        show-overflow
        stripe
        round
        auto-resize
        ref="addlstinfoTable"
        max-height="450px"
        @checkbox-change="selectChangeEvent"
        @checkbox-all="selectChangeEvent"
        :column-config="{ resizable: true }"
        :export-config="{}"
        :tooltip-config="{ theme: 'light' }"
        empty-text="暂无数据"
        :data="tableData"
        @cell-dblclick="cellDBLClickEvent"
        v-loading="loading"
      >
        <vxe-table-column
          v-for="(column, index) in tableColumnList"
          :key="index"
          v-bind="column"
        >
          <!-- 表格中需要塞入dom的列 -->
          <template v-slot="{ row }" v-if="column.field == 'id'">
            <el-button
              type="text"
              icon="fa fa-list green"
              @click="showPhoneList(row)"
              title="通讯录明细"
              style="color: #1ab394; font-size: 16px"
            ></el-button>
            <el-button
              type="text"
              icon="fa fa-cloud-upload green"
              @click="showDialog(row)"
              title="导入"
              style="color: #1ab394; font-size: 16px"
            ></el-button>
          </template>
          <template v-slot="{ row }" v-else-if="column.field == 'fshare'">
            <span v-if="row.fshare == 0" style="color: #1ab394"
              >用户私有，不共享</span
            >
            <span v-else-if="row.fshare == 1" style="color: #ed5666"
              >机构内部共享</span
            >
            <span v-else style="color: #dea726">所有用户共享</span>
          </template>
          <template v-slot="{ row }" v-else-if="column.field == 'entpno'">
            {{ BranchFormat(row.entpno) }}
          </template>
          <template v-slot="{ row }" v-else-if="column.field == 'status'">
            <el-tooltip
              effect="light"
              :content="row.status == 0 ? '点击停用' : '点击启用'"
              placement="right"
            >
              <button
                @click.stop="() => {}"
                style="background-color: transparent; border: transparent"
              >
                <el-switch
                  type="primary"
                  v-model="row.status"
                  active-value="0"
                  inactive-value="1"
                  active-color="#13ce66"
                  inactive-color="#909399"
                  @change="batchStartOrStop(row)"
                >
                </el-switch>
              </button>
            </el-tooltip>
          </template>
        </vxe-table-column>
      </vxe-table>
      <!-- 表格分页器 -->
      <vxe-pager
        v-show="totalResult > 0"
        size="mini"
        :current-page="tablePage.currentPage"
        :page-size="tablePage.pageSize"
        :total="totalResult"
        :layouts="['Sizes', 'Total']"
        @page-change="handlePageChange"
        style="float: left"
      >
      </vxe-pager>
      <vxe-pager
        v-show="totalResult > 0"
        size="mini"
        :current-page="tablePage.currentPage"
        :page-size="tablePage.pageSize"
        :total="totalResult"
        :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump']"
        @page-change="handlePageChange"
      ></vxe-pager>
      <addlstinfo-dialog
        ref="addlstinfoDialog"
        @get-data="getDataFirstPage"
        :id="dialogId"
        :visible.sync="visible"
        :entpnames="entpnames"
        :type="type"
      ></addlstinfo-dialog>
      <addresslist
        ref="addresslist"
        @get-data="getDataFirstPage"
        :id="grpid"
        :customer="customer"
        :abbreviation="abbreviation"
        :grpuserName="grpuserName"
        :visible.sync="grpvisible"
      ></addresslist>
      <phlstinfoupload
        ref="addresslist"
        :id="uploadid"
        :lscode="lscode"
        :visible.sync="pgonedialog"
      ></phlstinfoupload>
      <!-- <institution-dialog ref="institutionDialog"
                          :visible.sync="entpFormVisible"
                          @selected-items="updateSelectedItems" /> -->
    </div>
  </div>
</template>

<script>
import addlstinfoDialog from "@/views/PhoneList/components/addlstinfoDialog";
import addresslist from "@/views/PhoneList/components/addresslist";
import phlstinfoupload from "@/views/PhoneList/components/phlstinfoUploadDialog.vue";
import institutionDialog from "@/views/Theremanage/components/institutionDialog.vue";
import { deepClone, paging } from "@/utils";
import {
  getGrpLst,
  getCommonAgentList,
  del,
  updGrpStat,
} from "@/api/PhoneList/addlstinfo";
import { getEntpList } from "@/api/account";
import Treeselect from "@riophae/vue-treeselect";
import "@riophae/vue-treeselect/dist/vue-treeselect.css";
import { getEntpNo } from "@/api/commonApi";

export default {
  name: "addlstinfo",
  components: {
    addlstinfoDialog,
    addresslist,
    phlstinfoupload,
    institutionDialog,
    Treeselect,
  },
  computed: {
    // 删除按钮是否不能使用
    delDisable() {
      let data = this.selectData;
      if (data.length == 0) {
        return true;
      }
      return false;
    },
    // 删除按钮的title
    delTitle() {
      let data = this.selectData;
      if (data.length == 0) {
        return "请选择一条数据！";
      }
      return "删除选中的数据";
    },
    BranchFormat() {
      const map = new Map();
      this.showModel.entpList.forEach((item) => {
        map.set(item.value, item.label);
      });
      return (data) => {
        return map.get(data) || data;
      };
      // return (data) => {
      //   for (let i = 0; i < this.showModel.entpList.length; i++) {
      //     if (data == this.showModel.entpList[i].value) {
      //       return this.showModel.entpList[i].label
      //     }
      //   }
      //   return data
      // }
    },
  },

  data() {
    let that = this;
    return {
      // 查询条件
      searchform: {
        entpno: null,
        fshare: "",
        addrname: "",
      },
      entpFormVisible: false,
      // 表格相关
      tableData: [],
      selectData: [],
      loading: false,
      tableColumnList: [
        { type: "checkbox", width: "35px" },
        {
          field: "id",
          title: "操作",
          "min-width": 20,
        },
        {
          field: "entpno",
          title: "归属机构",
          "min-width": 90,
        },
        {
          field: "username",
          title: "所属用户",
          "min-width": 90,
        },
        { field: "addrname", title: "简称", "min-width": 90 },
        {
          field: "status",
          title: "状态",
          width: "100px",
          type: "html",
          align: "center",
        },
        {
          field: "fshare",
          title: "共享标志",
          "min-width": 110,
        },
        {
          field: "lasttime",
          title: "最后更新时间",
          "min-width": 110,
        },
      ],
      totalResult: 0,
      tablePage: {
        currentPage: 1,
        pageSize: 10,
      },

      dialogId: "",
      visible: false,
      grpid: "",
      lscode: "",
      grpuserName: "",
      customer: "",
      abbreviation: "",
      grpvisible: false,
      pgonedialog: false,
      type: "",
      uploadid: "",
      showModel: {
        entpList: [],
      },

      fshareOptions: [
        { value: "0", label: "用户私有，不共享" },
        // { value: "1", label: "机构内部共享" },
        { value: "2", label: "所有用户共享" },
      ],
      entpnoOptions: [],
      entpnames: "",
      disableSelectField: false,
      methodTimings: {}, // 用于存储方法的执行时间
      datalist: [
        {
          id: "",
          label: "",
          children: [],
        },
      ],
      //如果机构下面没有内容的话去除下拉图标以及样式  add by zhy 20231031
      normalizer: (node) => {
        return {
          id: node.entpid,
          label: node.label,
          children:
            node.children && node.children.length > 0 ? node.children : 0,
        };
        // return {
        //   children: node.children && node.children.length > 0 ? node.children : 0,
        // }
      },
    };
  },
  async mounted() {
    await this.getEntpNo();
    await this.getOrgList();
    await this.getAgentList();
    await this.getData();
  },
  methods: {
    //当vxe-table组件导出时状态没翻译 add by zhy 20231107
    statusFormatter({ cellValue }) {
      if (cellValue == 0) {
        return "启用";
      } else {
        return "停用";
      }
    },
    // 获取列表
    getData() {
      this.loading = true;
      let params = {};
      params.pageno = this.tablePage.currentPage;
      params.pagesize = this.tablePage.pageSize;
      if (this.searchform.entpno) {
        params.entpno = this.searchform.entpno;
        // const index = this.searchform.entpno.indexOf("-");
        // const contentBeforeDash = this.searchform.entpno.substring(0, index);
        // params.entpno = contentBeforeDash
      }
      if (this.searchform.fshare) params.fshare = this.searchform.fshare;
      if (this.searchform.addrname) params.addrname = this.searchform.addrname;
      getGrpLst(params)
        .then((res) => {
          if (res.rspcode == "00000") {
            this.tableData = res.data;
            this.tableData = deepClone(res.data);
            this.totalResult = parseInt(res.totalnum);
            this.selectData = [];
            this.$refs.addlstinfoTable.clearCurrentRow();
          }
          this.loading = false;
        })
        .catch((err) => {
          this.loading = false;
        });
    },
    // 回到第一页获取列表
    async getDataFirstPage() {
      this.tablePage.currentPage = 1;
      this.getData();
    },
    // 切换页数事件
    async handlePageChange({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      await this.getData();
    },

    // 启用|停用
    async batchStartOrStop(row) {
      let ids = "";
      let mode = "";
      let id = "";
      id = row.id;
      ids = row.uid;
      mode = row.status;
      ids = ids.substr(0, ids.length);

      const formData = new FormData();
      formData.append("id", id);
      formData.append("uid", ids);
      formData.append("mode", mode);
      const res = await updGrpStat(formData);
      if (res.rspcode === "00000") {
        if (mode == 0) {
          this.$message.success("启用成功！");
        } else {
          this.$message.success("停用成功！");
        }
      } else {
        row.status = row.status == 0 ? "1" : "0";
      }
    },
    // 表格单选事件
    selectChangeEvent({ row }) {
      this.selectData = this.$refs.addlstinfoTable.getCheckboxRecords();
    },
    // 新增弹窗
    addUser() {
      this.dialogId = "0";
      this.visible = true;
      this.type = "add";
    },
    // 双击弹窗
    cellDBLClickEvent({ row }) {
      this.dialogId = row.id;
      this.entpnames = row.entpid + "-" + row.entpname;
      this.visible = true;
      this.type = "readOnly";
    },
    //删除
    del() {
      const data = this.selectData;
      if (data.length == 1) {
        const id = data[0].id;
        this.$confirm("确认要删除这一条记录吗？", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        })
          .then(async () => {
            const formData = new FormData();
            formData.append("id", id);
            formData.append("mode", 2);
            const res = await del(formData);
            if (res.rspcode === "00000") {
              this.$message.success("删除成功!");
              this.getDataFirstPage();
            }
          })
          .catch(() => {
            this.$message.info("已取消删除");
          });
      } else {
        this.$message.error("请选择一行");
      }
    },
    //通讯录明细
    showPhoneList(data) {
      this.grpuserName = data.entpid + "-" + data.entpname;
      this.customer = data.loginacct + "-" + data.username;
      this.abbreviation = data.addrname;
      this.grpid = data.id;
      this.grpvisible = true;
    },
    /* 获取代理商列表 */
    getAgentList() {
      let list = [];
      getCommonAgentList().then((res) => {
        if (res.rspcode == "00000") {
          const data = res.data;
          for (let i = 0; i < data.length; i++) {
            list.push({
              value: data[i].entpid,
              label: data[i].entpid + "-" + data[i].entpname,
            });
          }
          this.showModel.entpList = list;
        }
      });
    },
    //详情 add byz hy 20230711
    detail() {
      if (this.selectData.length == 1) {
        this.entpnames =
          this.selectData[0].entpid + this.selectData[0].entpname;
        this.dialogId = this.selectData[0].id;
        this.visible = true;
        this.type = "readOnly";
      } else {
        this.$message.error("请选择一行");
      }
    },
    showDialog(data) {
      this.lscode = data.addrname;
      this.uploadid = data.id;
      this.pgonedialog = true;
    },
    // // 更新父组件的选中项
    // updateSelectedItems (items) {
    //   // this.searchform.entpno = items;
    //   this.$set(this.searchform, 'entpno', items);
    // },
    // // 点击归属机构 add by zhy 20230703
    // handleinstitutionClick () {
    //   this.entpFormVisible = true;
    // },
    // 获取机构列表
    async getOrgList() {
      // this.showModel.entpNoOptions = await getEntpNoLst();
      await getEntpList().then((res) => {
        this.customerListOptions = res.data;
        const matchingItems = [];
        for (let index = 0; index < res.data.length; index++) {
          const item = res.data[index];
          if (item.status == "0") {
            if (
              this.datalist[0].entpid == item.pentpno ||
              (!item.pentpno && this.datalist[0].entpid !== item.entpid)
            ) {
              item.children = [];
              item.id = item.entpid;
              item.label = item.entpid + "-" + item.entpname;
              this.datalist[0].children.push(item);
            } else {
              matchingItems.push(item);
            }
          }
        }
        for (let index = 0; index < matchingItems.length; index++) {
          const item = matchingItems[index];
          for (let ex = 0; ex < this.datalist[0].children.length; ex++) {
            const el = this.datalist[0].children[ex];
            if (el.entpid == item.pentpno && el.status == "0") {
              item.children = [];
              item.id = item.entpid;
              item.label = item.entpid + "-" + item.entpname;
              el.children.push(item);
            }
          }
        }
      });
    },
    //获取子组件列表
    async getEntpNo() {
      await getEntpNo().then((res) => {
        this.datalist[0].label =
          res.data[0].entpid + "-" + res.data[0].entpname;
        this.datalist[0].entpid = res.data[0].entpid;
        this.datalist[0].children = [];
      });
    },
  },
};
</script>
<style scoped>
/* 选中行的颜色 */
>>> .row--current {
  background-color: rgb(250, 236, 216) !important;
}

/deep/ .el-input.is-disabled .el-input__inner {
  color: #000000;
}

/deep/ .el-textarea.is-disabled .el-textarea__inner {
  background-color: #f5f7fa;
  border-color: #dfe4ed;
  color: #000;
  cursor: not-allowed;
}

/* 控制搜索条件选框 */
#searchform >>> .el-form-item__label {
  font-size: 12px !important;
}

#searchform >>> .el-form-item--mini.el-form-item {
  margin-bottom: 0px;
}

.el-form-item {
  margin-bottom: 2px;
}
</style>
<style>
.custom-select .el-input__prefix {
  right: 2%;
}
.custom-select .el-select__caret {
  display: none !important;
}
.sendentpno .vue-treeselect__control {
  height: 26px;
  line-height: 26px;
  margin-top: 4px;
}
.sendentpno .vue-treeselect__placeholder,
.vue-treeselect__single-value {
  line-height: 28px;
}
</style>
