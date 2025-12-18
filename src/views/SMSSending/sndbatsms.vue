<!-- 批量短信查询 -->
<template>
  <div class="app-container">
    <el-form id="searchform"
             :rules="rules"
             label-width="80px">
      <el-row :gutter="20">
        <!-- <el-col :span="8">
          <el-form-item label="发送账号："
                        prop="Branch">
            <el-select v-model="formModel.Branch"
                       filterable
                       clearable
                       placeholder="请选择"
                       size="mini"
                       style="width: 80%">
              <el-option v-for="item in customerListOptions"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col> -->
        <el-col :span="8">
          <el-form-item label="发送机构："
                        class="sendentpno"
                        prop="branch">
            <!-- <el-select v-model="formModel.branch"
                       filterable
                       clearable
                       placeholder="请选择"
                       size="mini"
                       style="width: 80%">
              <el-option v-for="item in customerListOptions"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select> -->
            <treeselect :options="datalist"
                        :normalizer="normalizer"
                        size="mini"
                        placeholder="请选择发送机构"
                        noChildrenText="没有数据了"
                        style="width: 80%;font-size: 12px;"
                        noOptionsText="没有数据"
                        noResultsText="没有搜索结果"
                        v-model="formModel.branch" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="制定时间："
                        prop="daterange">
            <el-date-picker v-model="daterange"
                            :clearable="false"
                            :editable="false"
                            type="daterange"
                            value-format="yyyy-MM-dd"
                            size="mini"
                            style="width: 80%"></el-date-picker>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="产品编号："
                        prop="prdtid">
            <el-select v-model="formModel.prdtid"
                       filterable
                       clearable
                       size="mini"
                       placeholder="请选择"
                       style="width: 80%">
              <el-option v-for="item in prdtTypeOptions"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20"
              v-if="showModel.advanceSearchFlag">
        <el-col :span="8">
          <el-form-item label="批次号："
                        prop="batno">
            <el-input v-model="formModel.batno"
                      size="mini"
                      placeholder="查询批次号不少于6位"
                      style="width: 80%"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="状态：">
            <el-select v-model="formModel.status"
                       clearable
                       placeholder="请选择"
                       size="mini"
                       style="width: 80%">
              <el-option v-for="item in statusOptions"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="类型：">
            <el-select v-model="formModel.fctgy"
                       clearable
                       placeholder="请选择"
                       size="mini"
                       style="width: 80%">
              <el-option v-for="item in fctgyOptions"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <vxe-toolbar :custom="{ immediate: true }"
                 ref="xToolbar"
                 :refresh="{ query: getDataFirstPage }">
      <template v-slot:buttons>
        <el-button type="primary"
                   size="mini"
                   icon="fa fa-search"
                   @click="getDataFirstPage">
          搜索
        </el-button>
        <el-button type="primary"
                   size="mini"
                   icon="fa fa-plus"
                   @click="addbatsms">
          新增
        </el-button>
        <el-button type="primary"
                   size="mini"
                   icon="fa fa-edit"
                   @click="showSndBatSmsDtl">
          修改
        </el-button>
        <el-button type="warning"
                   size="mini"
                   icon="fa fa-file"
                   @click="sendNow">
          立即发送
        </el-button>
        <el-button type="primary"
                   size="mini"
                   icon="fa fa-circle"
                   @click="stopNow">
          暂停
        </el-button>
        <el-button type="primary"
                   size="mini"
                   icon="fa fa-trash"
                   @click="delInfo">
          删除
        </el-button>
        <el-button size="mini"
                   :icon="toggleAdvanceIcon"
                   @click="toggleAdvanceSearch">
          展开
        </el-button>
      </template>
    </vxe-toolbar>
    <div>
      <vxe-table highlight-hover-row
                 size="mini"
                 border
                 row-key
                 show-overflow
                 stripe
                 round
                 auto-resize
                 ref="xTable"
                 row-id="id"
                 max-height="450px"
                 :column-config="{ resizable: true }"
                 :export-config="{}"
                 :tooltip-config="{ theme: 'light' }"
                 empty-text="暂无数据"
                 @cell-dblclick="cellDBLClickEvent"
                 :data="sndbatTableData"
                 v-loading="sndbatloading"
                 @checkbox-change="selectChangeEvent"
                 @checkbox-all="selectChangeEvent">
        <vxe-table-column v-for="(column, index) in sndbattableColumnList"
                          :key="index"
                          v-bind="column">
          <template v-slot="{ row }"
                    v-if="column.field == '#'">
            <i class="fa fa-server"
               title="批量明细查询"
               @click="showBatSmsDtl(row)"
               style="cursor: pointer;color:#67C23A;"></i>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'cnt'">
            <span style="color:#ed5666;">{{ row.succcnt }}</span><span>/{{ row.ttlcnt }}</span>
          </template>
          <!-- <template v-slot="{ row }"
                    v-else-if="column.field == 'entpno'">
            <span style="color:#337ab7;">{{ row.entpno }}</span>
          </template> -->
          <template v-slot="{ row }"
                    v-else-if="column.field == 'branch'">
            <span style="color: #1c84c6; cursor: pointer; text-align: center"
                  :title="branchchange(row.branch)">{{ row.branch }}</span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'content'">
            <span style="color:#337ab7;cursor: pointer;"
                  :title="row.content">{{ row.content }}</span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'status'">
            <span style="color:#1ab394;"
                  v-if="row.status === '0'">待提交</span>
            <span style="color:#ed5666;"
                  v-else-if="row.status === '1'">暂停</span>
            <span style="color:#FFBB00;"
                  v-else-if="row.status === '3'">处理中</span>
            <span style="color:#1c84c6;"
                  v-else-if="row.status === '9'">提交完成</span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'fctgy'">
            <span style="color:#1ab394;"
                  v-if="row.fctgy === '0'">普通批量</span>
            <span style="color:#DEA726;"
                  v-else-if="row.fctgy === '1'">定制短信</span>
            <span style="color:#1c84c6;"
                  v-else-if="row.fctgy === '2'">定时调度</span>
            <span style="color:#1c84c6;"
                  v-else-if="row.fctgy === '3'">定时调度</span>
            <span v-else></span>
          </template>
        </vxe-table-column>
      </vxe-table>
      <vxe-pager v-show="totalResult > 0"
                 size="mini"
                 :current-page="tablePage.currentPage"
                 :page-size="tablePage.pageSize"
                 :total="totalResult"
                 :layouts="['Sizes', 'Total']"
                 @page-change="handlePageChange"
                 style="float: left">
      </vxe-pager>
      <vxe-pager v-show="totalResult > 0"
                 size="mini"
                 :current-page="tablePage.currentPage"
                 :page-size="tablePage.pageSize"
                 :total="totalResult"
                 :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump']"
                 @page-change="handlePageChange"></vxe-pager>
    </div>
    <sndbatsmsdtl-dialog ref="sndbatsmsdtlDialog"
                         :batno="sndbatsmsdtl.batno"
                         @get-data="getBatSmsList"
                         :visible.sync="sndbatsmsdtl.dialogVisible"></sndbatsmsdtl-dialog>
    <qrybatsms-dialog ref="qrybatsmsDialog"
                      :batno="qrybatsms.batno"
                      :visible.sync="qrybatsms.dialogVisible"></qrybatsms-dialog>
  </div>
</template>

<script>
import { deepClone, paging } from "@/utils/index.js";
import {
  getBatSmsList,
  getPrdtList,
  sendNow,
  stopNow,
  delInfo,
  getAccount
} from "@/api/smssending.js";
import { paramsToFormData } from "@/utils/tools";
import sndbatsmsdtlDialog from "./components/sndbatsmsdtlDialog";
import qrybatsmsDialog from "./components/qrybatsmsDialog.vue";
import { getEntpList } from "@/api/account";
import {
  getCommonEntpNoLst
} from "@/api/commonApi";
import { getEntpNo } from "@/api/commonApi";
import Treeselect from '@riophae/vue-treeselect'
import '@riophae/vue-treeselect/dist/vue-treeselect.css'

export default {
  name: "sndbatsms",
  components: {
    sndbatsmsdtlDialog,
    qrybatsmsDialog,
    Treeselect
  },
  computed: {
    // 更多条件的图标
    toggleAdvanceIcon () {
      if (this.showModel.advanceSearchFlag) {
        return "fa fa-chevron-circle-up";
      } else {
        return "fa fa-chevron-circle-down";
      }
    },
    branchchange () {
      const map = new Map();
      this.customerListOptions.forEach(item => {
        map.set(item.entpid, item.entpname);
      });
      return (data) => {
        const entpno = map.get(data);
        return `${data}-${entpno}`;
      }
    },
  },
  data () {
    var that = this;
    return {
      formModel: {
        custno: "",
        prdtid: "",
        batno: "",
        bgtime: "",
        edtime: "",
        status: "",
        fctgy: "",
        branch: null, //增加发送机构 add by zhy 20230712
      },
      customerListOptions: [],
      daterange: [],
      prdtTypeOptions: [],
      statusOptions: [
        { value: "0", label: "待提交" },
        { value: "1", label: "暂停" },
        { value: "3", label: "处理中" },
        { value: "9", label: "提交成功" },
      ],
      fctgyOptions: [
        { value: "0", label: "普通批量" },
        { value: "1", label: "定制短信" },
        { value: "2", label: "定时调度" },
      ],
      allTableData: [],
      sndbatTableData: [],
      sndbatloading: false,
      sndbattableColumnList: [
        { type: "checkbox", width: 40 },
        { field: "#", title: "操作", width: 70, align: "center", },
        {
          field: "branch",
          title: "发送机构",
          'min-width': 100,
        },
        { field: "content", title: "短信内容", 'min-width': 200 },
        { field: "batno", title: "任务号", 'min-width': 220 },
        {
          field: "status",
          title: "状态",
          'min-width': 75,
        },
        {
          field: "fctgy",
          title: "类型",
          'min-width': 75,
        },
        { field: "cnt", title: "号码数", 'min-width': 90 },
        {
          field: "lasttime",
          title: "最后更新时间",
          sortable: false,
          'min-width': 240,
        },
      ],
      selectData: [],
      totalResult: 0,
      tablePage: {
        currentPage: 1,
        pageSize: 10,
      },
      rules: {},
      sndbatsmsdtl: {
        batno: "",
        dialogVisible: false,
      },
      qrybatsms: {
        batno: "",
        dialogVisible: false,
      },
      showModel: {
        custList: [], // 短信账号列表
        advanceSearchFlag: false,
        advarceIconClass: 'fa fa-chevron-circle-down'
      },
      datalist: [{
        id: '',
        label: '',
        children: []
      }],
      //如果机构下面没有内容的话去除下拉图标以及样式  add by zhy 20231031
      normalizer: (node) => {
        return {
          id: node.entpid,
          label: node.label,
          children: node.children && node.children.length > 0 ? node.children : 0,
        }
        // return {
        //   children: node.children && node.children.length > 0 ? node.children : 0,
        // }
      },
      falseShow: false
    };
  },
  async mounted () {
    /* 初始化时间 */
    var dateNow = new Date();
    var date = {
      year: dateNow.getFullYear(),
      month: dateNow.getMonth() + 1,
      day: dateNow.getDate(),
    };
    this.formModel.edtime =
      date.year +
      "-" +
      (date.month >= 10 ? date.month : "0" + date.month) +
      "-" +
      (date.day >= 10 ? date.day : "0" + date.day); // 结束时间
    dateNow.setDate(dateNow.getDate() - 7);
    date = {
      year: dateNow.getFullYear(),
      month: dateNow.getMonth() + 1,
      day: dateNow.getDate(),
    };
    this.formModel.bgtime =
      date.year +
      "-" +
      (date.month >= 10 ? date.month : "0" + date.month) +
      "-" +
      (date.day >= 10 ? date.day : "0" + date.day); // 开始时间
    this.daterange.push(this.formModel.bgtime);
    this.daterange.push(this.formModel.edtime);

    /* 获取表格数据 */
    // await this.getCustList();
    await this.getEntpNo();
    await this.getCommonEntpNoLst();
    await this.getPrdtList();
    await this.getBatSmsList();
  },
  watch: {
    'formModel.branch' (newValue) {
      if (newValue) {
        let params = {}
        params.entpid = this.formModel.branch
        getAccount(paramsToFormData(params)).then(res => {
          this.showModel.custList.forEach((item, index) => {
            if (item.value == res.custno) {
              this.formModel.custno = item.label
              this.getPrdtTypeList();
            }
          })
        })
      }
    }
  },
  methods: {
    /* 获取批量短信列表 */
    async getBatSmsList () {
      this.sndbatloading = true;
      let params = {};
      params.pageno = this.tablePage.currentPage;
      params.pagesize = this.tablePage.pageSize;
      if (this.formModel.branch) params.branch = this.formModel.branch;
      if (this.formModel.prdtid) params.prdtid = this.formModel.prdtid;
      if (this.formModel.batno) params.batno = this.formModel.batno;
      if (this.daterange) {
        params.bgdate = this.daterange[0];
        params.eddate = this.daterange[1];
      }
      if (this.formModel.status) params.status = this.formModel.status;
      if (this.formModel.fctgy) params.fctgy = this.formModel.fctgy;

      const res = await getBatSmsList(params);
      if (res.rspcode == "00000") {
        this.allTableData = deepClone(res.data);
        this.sndbatTableData = paging(
          this.tablePage.currentPage,
          this.tablePage.pageSize,
          this.allTableData
        ).data; // 前端分页
        this.totalResult = parseInt(res.totalnum);
      }
      this.sndbatloading = false;
    },
    //回到第一页搜索
    getDataFirstPage () {
      this.tablePage.currentPage = 1;
      this.getBatSmsList();
    },
    /* checkbox 选单事件 */
    selectChangeEvent () {
      this.selectData = this.$refs.xTable.getCheckboxRecords();
    },
    /* 切换页数事件 */
    async handlePageChange ({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      await this.getBatSmsList();
    },
    /* 获取短信账号列表 */
    // async getCustList () {
    //   let list = [];
    //   const res = await getCustList();
    //   if (res.rspcode !== "00000") {
    //     return list;
    //   }
    //   const data = res.data;
    //   for (let i = 0; i < data.length; i++) {
    //     list.push({
    //       value: data[i].custno,
    //       label: data[i].custno + "-" + data[i].custname,
    //     });
    //   }
    //   this.customerListOptions = list;
    //   return list;
    // },
    // 获取机构列表 add by zhy 20230712
    async getCommonEntpNoLst () {
      await getEntpList().then(res => {
        const matchingItems = []
        this.customerListOptions = res.data;
        for (let index = 0; index < res.data.length; index++) {
          const item = res.data[index]
          if (item.status == '0') {
            if (this.datalist[0].entpid == item.pentpno || !item.pentpno && this.datalist[0].entpid !== item.entpid) {
              item.children = []
              item.id = item.entpid
              item.label = item.entpid + '-' + item.entpname
              this.datalist[0].children.push(item)
            } else {
              matchingItems.push(item)
            }
          }
        }
        for (let index = 0; index < matchingItems.length; index++) {
          const item = matchingItems[index]
          for (let ex = 0; ex < this.datalist[0].children.length; ex++) {
            const el = this.datalist[0].children[ex]
            if (el.entpid == item.pentpno && el.status == '0') {
              item.children = []
              item.id = item.entpid
              item.label = item.entpid + '-' + item.entpname
              el.children.push(item)
            }
          }
        }
      })
      // await getCommonEntpNoLst()
      //   .then(async (res) => {
      //     for (let i = 0; i < res.data.length; i++) {
      //       this.customerListOptions.push({
      //         value: res.data[i].entpid,
      //         label: `${res.data[i].entpid} - ${res.data[i].entpname}`,
      //       });
      //     }
      //   })
    },
    async getEntpNo () {
      await getEntpNo().then(res => {
        this.datalist[0].label = res.data[0].entpid + '-' + res.data[0].entpname
        this.datalist[0].entpid = res.data[0].entpid
        this.datalist[0].children = []
      })
    },
    /* 获取产品列表 */
    async getPrdtList () {
      let list = [];
      let params = {};
      params.branch = this.formModel.branch;
      const res = await getPrdtList(params);
      if (res.rspcode !== "00000") {
        return list;
      }
      const data = res.data;
      for (let i = 0; i < data.length; i++) {
        list.push({
          value: data[i].prdtid,
          label: data[i].prdtid + "-" + data[i].prdtname,
        });
      }
      this.prdtTypeOptions = list;
      return list;
    },
    /* 新增 */
    addbatsms () {
      this.$router.push({ path: "./sndbatsms_add" });
    },
    /* 修改按钮弹窗 */
    showSndBatSmsDtl () {
      if (this.selectData.length != 1) {
        this.$message.error("请选中一项表格内容");
        return;
      }
      this.sndbatsmsdtl.batno = this.selectData[0].batno;
      this.sndbatsmsdtl.dialogVisible = true;
    },
    //双击表格
    cellDBLClickEvent ({ row }) {
      this.sndbatsmsdtl.batno = row.batno;
      this.sndbatsmsdtl.dialogVisible = true;
    },
    /* 立即发送 */
    async sendNow () {
      if (this.selectData.length != 1) {
        this.$message.error("请选中一项表格内容");
        return;
      }
      if (this.selectData[0].status != 1) {
        this.$message.error("非暂停状态不可操作");
        return;
      }
      this.$confirm("确认要发送这条记录吗？", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(async () => {
          const res = await sendNow({ batno: this.selectData[0].batno });
          if (res.rspcode == "00000") {
            this.$message.success("操作成功");
            this.getBatSmsList();
          }
          //  else {
          //   this.$message.error(res.rspmsg);
          // }
        })
        .catch(() => {
          this.$message.info("已取消立即发送");
        });
    },
    /* 暂停 */
    async stopNow () {
      if (this.selectData.length != 1) {
        this.$message.error("请选中一项表格内容");
        return;
      }
      if (this.selectData[0].status != 0) {
        this.$message.error("非待提交状态不可操作");
        return;
      }
      this.$confirm("确认要暂停这条记录吗？", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(async () => {
          const res = await stopNow({ batno: this.selectData[0].batno });
          if (res.rspcode == "00000") {
            this.$message.success("操作成功");
            this.getBatSmsList();
          }
          // else {
          //   this.$message.error(res.rspmsg);
          // }
        })
        .catch(() => {
          this.$message.info("已取消");
        });
    },
    /* 删除 */
    async delInfo () {
      if (this.selectData.length != 1) {
        this.$message.error("请选中一项表格内容");
        return;
      }
      if (this.selectData[0].status != 1) {
        this.$message.error("非暂停状态不可删除");
        return;
      }
      let params = {}
      params.batno = this.selectData[0].batno;
      params.mode = "2";
      this.$confirm("确认要删除这条记录吗？", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(async () => {
          const res = await delInfo(paramsToFormData(params));
          if (res.rspcode == "00000") {
            this.$message.success("操作成功");
            this.getBatSmsList();
          }
          //  else {
          //   this.$message.error(res.rspmsg);
          // }
        })
        .catch(() => {
          this.$message.info("已取消");
        });
    },
    /* 操作列详情按钮 */
    showBatSmsDtl (data) {
      this.qrybatsms.batno = data.batno;
      this.qrybatsms.dialogVisible = true;
    },
    // 更多条件操作
    toggleAdvanceSearch () {
      this.showModel.advanceSearchFlag = !this.showModel.advanceSearchFlag;
    },
  },
};
</script>

<style scoped>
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
