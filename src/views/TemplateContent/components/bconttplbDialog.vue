<template>
  <div class="app-container">
    <el-form id="searchform"
             label-width="80px">
      <el-row :gutter="20">
        <!-- <el-col :span="8">
          <el-form-item label="归属账号">
            <el-select v-model="formModel.custno"
                       size="mini"
                       placeholder="请选择"
                       clearable
                       style="width: 70%">
              <el-option v-for="item in customerListOptions"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col> -->
        <!-- <el-col :span="8">
          <el-form-item label="业务渠道">
            <el-select v-model="formModel.bcode"
                       size="mini"
                       placeholder="请选择"
                       clearable
                       style="width: 70%">
              <el-option v-for="item in customerListOptions"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col> -->
        <el-col :span="8">
          <el-form-item label="模板编号：">
            <el-input v-model="formModel.tplno"
                      size="mini"
                      style="width: 70%"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="模板名称：">
            <el-input v-model="formModel.tplnm"
                      size="mini"
                      style="width: 70%"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="系统渠道："
                        prop="inchnl">
            <el-select clearable
                       filterable
                       size="mini"
                       style="width: 70%"
                       placeholder="请选择"
                       :disabled="formModel.type == 'readOnly'"
                       v-model="formModel.inchnl">
              <el-option :key="item.value"
                         :label="item.label"
                         :value="item.value"
                         v-for="item in showModel.inChnlListOptions">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20"
              v-show="advanceSearchFlag">
        <el-col :span="8">
          <el-form-item label="业务渠道："
                        prop="bcode">
            <!-- v-if="formModel.custno" -->
            <el-select v-model="formModel.bcode"
                       filterable
                       clearable
                       size="mini"
                       placeholder="请选择"
                       style="width: 70%">
              <el-option v-for="item in inchnlLists"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <vxe-toolbar :custom="{ immediate: true }"
                   ref="xToolbar"
                   :refresh="{ query: getDataFirstPage }">
        <template v-slot:buttons>
          <el-button style="display: inline-block"
                     type="primary"
                     size="mini"
                     icon="fa fa-search"
                     @click="getDataFirstPage">
            搜索
          </el-button>
          <el-dropdown @command="selectPrmtp">
            <el-button type="primary"
                       size="mini"
                       icon="fa fa-filter"
                       style="margin-left: 10px; margin-right: 10px">
              筛选
              <i class="el-icon-caret-bottom"></i>
            </el-button>
            <el-dropdown-menu slot="dropdown">
              <el-dropdown-item v-for="(item, index) in switchList"
                                :key="index"
                                :command="item.value">{{ item.label }}
              </el-dropdown-item>
            </el-dropdown-menu>
          </el-dropdown>
          <el-button size="mini"
                     :icon="advarceIconClass"
                     @click="toggleAdvanceSearch"> 展开</el-button>
          <el-button style="display: inline-block"
                     type="primary"
                     size="mini"
                     icon="fa fa-plus"
                     @click="addInfo">
            新增
          </el-button>
          <el-button style="display: inline-block"
                     type="primary"
                     size="mini"
                     v-if="falseShow"
                     icon="fa fa-eye"
                     @click="batchStartOrStop(0)">
            启用
          </el-button>
          <el-button style="display: inline-block"
                     type="primary"
                     size="mini"
                     v-if="falseShow"
                     icon="fa fa-eye-slash"
                     @click="batchStartOrStop(1)">
            停用
          </el-button>
          <el-button style="display: inline-block"
                     type="primary"
                     size="mini"
                     v-if="falseShow"
                     icon="fa fa-check-square-o"
                     @click="auditInfo()">
            审核
          </el-button>
          <el-button style="display: inline-block"
                     type="primary"
                     size="mini"
                     v-if="falseShow"
                     icon="fa fa-ticket"
                     @click="testInfo()">
            内容测试
          </el-button>
          <el-button style="display: inline-block"
                     type="danger"
                     size="mini"
                     v-if="falseShow"
                     icon="fa fa-trash-o"
                     :disabled="delDisable"
                     @click="delInfo()">
            删除
          </el-button>
        </template>
      </vxe-toolbar>
      <vxe-table highlight-hover-row
                 size="mini"
                 border
                 row-key
                 row-id="id"
                 show-overflow
                 stripe
                 round
                 auto-resize
                 ref="XTable"
                 :export-config="{}"
                 :column-config="{ resizable: true }"
                 :tooltip-config="{ theme: 'light' }"
                 empty-text="暂无数据"
                 :data="tableData"
                 v-loading="loading"
                 @cell-dblclick="cellDBLClickEvent"
                 @checkbox-change="selectChangeEvent"
                 @checkbox-all="selectChangeEvent">
        <vxe-table-column v-for="(column, index) in bconttplLists"
                          :key="index"
                          v-bind="column">
          <template v-slot="{ row }"
                    v-if="column.field == 'tplnm'">
            <span v-if="row.ftpl == 2"
                  style="color: #409eff">{{
              row.tplnm.replace(/\s/g, "&nbsp;")
            }}</span>
            <span v-else>{{ row.tplnm }}</span>
          </template>
          <!-- <template v-slot="{ row }"
                    v-else-if="column.field == 'custno'">
            <span v-if="row.custno == ''">
              <span>无</span>
            </span>
            <span v-else-if="row.custno == '*'">
              <span title="*-所有账号"
                    style="color: #409eff">*-所有账号</span>
            </span>
            <span v-else>
              <span v-for="(item, index) in customerListOptions">
                <span v-if="item.value == row.custno">
                  <span :title="item.label"
                        @click="toCust(row.custno)"
                        style="color: #409eff; cursor: pointer">{{ item.label }}</span>
                </span>
              </span>
            </span>
          </template> -->
          <template v-slot="{ row }"
                    v-else-if="column.field == 'auditstate'">
            <span v-if="row.auditstate == '9'"
                  style="color: grey">待审</span>
            <span v-if="row.auditstate == '0'"
                  style="color: #1ab394">通过</span>
            <span v-if="row.auditstate == '1'"
                  style="color: #ed5666">驳回</span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'state'">
            <span v-if="row.state == '1'"
                  style="color: #ed5666">停用</span>
            <span v-if="row.state == '0'"
                  style="color: #1ab394">启用</span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'inchnl'">
            <span v-if="row.inchnl == '*'">*-所有系统渠道</span>
            <span v-else-if="row.inchnl == ''"></span>
            <span v-else>{{row.inchnl}} -渠道</span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'bcode'">
            <span v-if="row.bcode == '*'">*-所有业务渠道</span>
            <span v-else-if="row.bcode == ''"></span>
            <span v-else>{{row.bcode}} -渠道</span>
          </template>
        </vxe-table-column>
      </vxe-table>
      <vxe-pager align="left"
                 size="mini"
                 :current-page="tablePage.currentPage"
                 :page-size="tablePage.pageSize"
                 :total="totalResult"
                 :layouts="['Sizes', 'Total']"
                 @page-change="handlePageChange"
                 style="float: left">
      </vxe-pager>
      <vxe-pager align="right"
                 size="mini"
                 :current-page="tablePage.currentPage"
                 :page-size="tablePage.pageSize"
                 :total="totalResult"
                 :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump']"
                 @page-change="handlePageChange">
      </vxe-pager>
    </el-form>
    <bconttpldtl-dialog ref="bconttpldtlDialog"
                        :visible.sync="bconttpldtl.dialogVisible"
                        :type="bconttpldtl.type"
                        :id="bconttpldtl.tplid"
                        @get-data="getBcontTplList" />
    <auditbconttpl-dialog ref="auditbconttplDialog"
                          :visible.sync="audittpl.dialogVisible"
                          :id="audittpl.id"
                          @get-data="getBcontTplList" />
    <bconttpltest-dialog ref="bconttpltestDialog"
                         :visible.sync="bconttpltest.dialogVisible" />
  </div>
</template>

<script>
import {
  getBcontTplList,
  startorstop,
  delInfo,
} from "@/api/TemplateContent/bconttpl";
import { deepClone, paging } from "@/utils/index.js";
import { paramsToFormData } from "@/utils/tools";
import BconttpldtlDialog from "./bconttpldtlDialog.vue";
import AuditbconttplDialog from "./auditbconttplDialog.vue";
import BconttpltestDialog from "./bconttpltestDialog.vue";
import { getEntpNoLst } from "@/utils/commonRequests";
import { getinchList } from "@/api/commonApi";
import { getlst } from "@/api/Busscode"
import { mapGetters } from "vuex";

export default {
  name: "bconttplbDialog",
  components: { BconttpldtlDialog, AuditbconttplDialog, BconttpltestDialog },
  computed: {
    // 删除按钮是否不能使用
    delDisable () {
      let data = this.selectData;
      if (data.length == 0) {
        return true;
      }
      return false;
    },
    ...mapGetters([
      'userrole', 'agentid'
    ]),
  },
  data () {
    var that = this;
    return {
      formModel: {
        custno: "",
        tplno: "",
        tplnm: "",
        auditstate: "",
        bcode: "", //发送机构 add by zhy 20230718
        tplctry: "1", // 页面发送模板 add by zhy 20230718
      },
      inchnlLists: [],
      activeName: "1",
      showModel: {
        inChnlListOptions: [] //系统渠道列表 add by zhy 20230710
      },
      advanceSearchFlag: false,         //展开条件显示隐藏
      advarceIconClass: 'fa fa-chevron-circle-down',              //展开条件按钮图标
      customerListOptions: [],
      switchList: [
        { value: "", label: "全部" },
        { value: "9", label: "待审" },
        { value: "0", label: "通过" },
        { value: "1", label: "驳回" },
      ],
      alltableData: [],
      tableData: [],
      loading: false,
      bconttplLists: [
        { type: "checkbox", 'min-width': '40px' },
        { field: "id", title: "id", visible: false, 'min-width': '50px' },
        { field: "tplno", title: "模板编号", 'min-width': '100px' },
        {
          field: "bcode",
          title: "业务渠道",
          'min-width': '180px',
        },
        { field: "inchnl", title: "系统渠道", 'min-width': '180px' },
        { field: "tplnm", title: "模板名称", 'min-width': '220px' },
        { field: "auditstate", title: "审核状态", 'min-width': '80px' },
        {
          field: 'usedcnt',
          title: '使用用户数',
          'min-width': '80px'
        },
        { field: "state", title: "状态", 'min-width': '80px' },
        { field: "lasttime", title: "最后更新时间", 'min-width': '150px' },
        // { field: "example", title: "备案内容" },
        { field: "remark", title: "备注", 'min-width': '100px' },
      ],
      tablePage: {
        currentPage: 1,
        pageSize: 10,
      },
      totalResult: 0,
      bconttpldtl: {
        dialogVisible: false,
        type: "",
        tplid: "",
      },
      audittpl: {
        dialogVisible: false,
        id: "",
      },
      bconttpltest: {
        dialogVisible: false,
      },
      selectData: [],
      falseShow: false
    };
  },
  async mounted () {
    if (this.userrole == '02') {
      this.falseShow = false
    } else {
      this.falseShow = true
    }
    // await this.GetCustNoList();
    await this.getBcontTplList();
    await this.getEntpList();
    await this.getinchList()
    await this.inchnlList()
  },
  methods: {
    //回到第一页搜索
    getDataFirstPage () {
      this.tablePage.currentPage = 1;
      this.getBcontTplList();
    },
    //获取短信账号列表
    // async GetCustNoList () {
    //   const list = await getCustNoList();
    //   this.customerListOptions = list;
    //   this.customerListOptions.unshift({
    //     value: "*",
    //     label: "*-所有账号",
    //   });
    // },
    //展开
    toggleAdvanceSearch () {
      this.advanceSearchFlag = !this.advanceSearchFlag
      if (!this.advanceSearchFlag) {
        this.advarceIconClass = 'fa fa-chevron-circle-down'
      } else {
        this.advarceIconClass = 'fa fa-chevron-circle-up'
      }
    },
    //获取变量模板列表
    async getBcontTplList () {
      this.loading = true;
      let params = {};
      // params.custno = this.formModel.custno;
      if (this.formModel.bcode) params.bcode = this.formModel.bcode;
      if (this.formModel.tplno) params.tplno = this.formModel.tplno;
      if (this.formModel.tplnm) params.tplnm = this.formModel.tplnm;
      if (this.formModel.inchnl) params.inchnl = this.formModel.inchnl;
      if (this.formModel.auditstate) params.auditstate = this.formModel.auditstate;
      if (this.formModel.tplctry) params.tplctry = this.formModel.tplctry;
      const res = await getBcontTplList(params);
      if (res.rspcode == "00000") {
        this.allTableData = deepClone(res.data);
        this.tableData = paging(
          this.tablePage.currentPage,
          this.tablePage.pageSize,
          this.allTableData
        ).data;
        this.totalResult = parseInt(res.totalnum);
        this.selectData = []
      }
      this.loading = false;
    },
    //切换下拉按钮
    async selectPrmtp (command) {
      this.tablePage.currentPage = 1;
      this.formModel.auditstate = command;
      for (let i = 0; i < this.switchList.length; i++) {
        if (command === this.switchList[i].value) {
          // this.radio = this.switchList[i].label;
          this.formModel.auditstate = this.switchList[i].value;
        }
      }
      this.getBcontTplList();
    },
    //新增
    addInfo () {
      this.bconttpldtl.type = "add";
      this.bconttpldtl.dialogVisible = true;
    },
    //启用、停用
    async batchStartOrStop (state) {
      if (this.selectData.length <= 0) {
        this.$message.error("请至少选择一行！");
        return;
      }
      let tplids = "";
      let stat = "";
      for (let i = 0; i < this.selectData.length; i++) {
        tplids += this.selectData[i].id + ",";
        stat += this.selectData[i].state;
      }
      if (stat.split("0").length - 1 > 0 && stat.split("1").length - 1 > 0) {
        this.$message.error("请选择状态相同的记录！");
        return;
      }
      tplids = tplids.substr(0, tplids.length - 1);
      let params = {};
      params.tplids = tplids;
      params.state = state;
      const res = await startorstop(paramsToFormData(params));
      if (res.rspcode !== "00000") {
        // this.$message.error(res.rspmsg);
        return;
      }
      if (state === 0) {
        this.$message.success("启用成功");
      } else {
        this.$message.success("停用成功");
      }
      this.selectData = []
      this.getBcontTplList();
    },
    //审核
    async auditInfo () {
      if (this.selectData.length != 1) {
        this.$message.error("请选择一行！");
        return;
      }
      this.audittpl.id = this.selectData[0].id;
      this.audittpl.dialogVisible = true;
    },
    //内容测试
    testInfo () {
      this.bconttpltest.dialogVisible = true;
    },
    //删除
    async delInfo () {
      if (this.selectData.length <= 0) {
        this.$message.error("请至少选择一行！");
        return;
      }
      let ids = "";
      for (let i = 0; i < this.selectData.length; i++) {
        ids += this.selectData[i].id + ",";
      }
      ids = ids.substr(0, ids.length - 1);
      this.$confirm(
        "确认要删除这" + this.selectData.length + "条记录吗？",
        "提示",
        {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }
      )
        .then(async () => {
          let params = {};
          params.tplids = ids;
          params.state = "2";
          const res = await delInfo(paramsToFormData(params));
          if (res.rspcode == "00000") {
            this.$message.success("删除成功");
            this.getBcontTplList();
          }
          // else {
          //   this.$message.error(res.rspmsg);
          // }
          this.selectData = []
        })
        .catch(() => { });
    },
    //双击事件
    cellDBLClickEvent ({ row }) {
      this.bconttpldtl.type = "update";
      this.bconttpldtl.tplid = row.id;
      this.bconttpldtl.dialogVisible = true;
    },
    //checkbox 选单事件
    selectChangeEvent () {
      this.selectData = this.$refs.XTable.getCheckboxRecords();
    },
    //切换页数事件
    async handlePageChange ({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      // await this.getData();
      await this.getBcontTplList();
    },
    // 前往短信账号
    toCust (item) {
      this.$router.push({ name: "短信账号管理", params: { custno: item } });
    },
    /* 获取发送机构 add by zhy 20230629 */
    async getEntpList () {
      this.customerListOptions = await getEntpNoLst();
      this.customerListOptions.unshift({
        value: "*",
        label: "*-所有机构",
      });
    },
    //获取系统渠道 add by zhy 20230707
    getinchList () {
      this.showModel.inChnlListOptions = []
      getinchList().then(res => {
        let status = ''
        res.data.forEach((item, index) => {
          if (item.state == 1) {
            status = '(已停用)'
          } else {
            status = ''
          }
          item.value = item.inchnl
          item.label = `${item.inchnl}${status} - ${item.inchnlnm}`
        })
        this.showModel.inChnlListOptions = res.data
        this.showModel.inChnlListOptions.unshift({ value: '*', label: '*-所有系统渠道' })
      })
    },
    //新增业务渠道 add by zhy 20230731
    inchnlList () {
      getlst().then(res => {
        res.data.forEach((item, index) => {
          item.value = item.bcode
          item.label = `${item.bcode} - ${item.bcodenm}`
        })
        this.inchnlLists = res.data
        this.inchnlLists.unshift({ value: '*', label: '*-所有业务渠道' })
      })
    }
  },
};
</script>

<style scoped>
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
.vxe-table .vxe-footer--column.col-red {
  background-color: red;
  color: red;
}
</style>
