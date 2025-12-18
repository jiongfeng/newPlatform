<template>
  <div class="app-container trijournal">
    <el-form :model="formModel"
             id="searchform"
             label-width="100px">
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item label="手机号码：">
            <el-input v-model="formModel.telNo"
                      size="mini"
                      style="width: 63%"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="姓名：">
            <el-input v-model="formModel.idNm"
                      size="mini"
                      style="width: 63%"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="身份证号：">
            <el-input v-model="formModel.idNo"
                      size="mini"
                      style="width: 63%"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20"
              v-if="advanceSearchFlag">
        <el-col :span="8">
          <el-form-item label="计费方式：">
            <el-select class="selector"
                       clearable
                       size="mini"
                       style="width: 63%"
                       placeholder="请选择"
                       remote
                       v-model="formModel.qryTp">
              <el-option :key="item.value"
                         :label="item.label"
                         :value="item.value"
                         v-for="item in searchModel.qryTpOptions">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="开始时间：">
            <el-date-picker :clearable="false"
                            :editable="false"
                            @change="changeBgdate"
                            placeholder="选择日期时间"
                            style="width: 63%"
                            size="mini"
                            type="datetime"
                            v-model="formModel.bgdate">
            </el-date-picker>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="截止时间：">
            <el-date-picker :editable="false"
                            onClick="saveEdvVlue()"
                            placeholder="选择日期时间"
                            style="width: 63%"
                            size="mini"
                            type="datetime"
                            v-model="formModel.eddate">
            </el-date-picker>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20"
              v-if="advanceSearchFlag">
        <el-col :span="8">
          <el-form-item label="提交方式：">
            <el-select class="selector"
                       clearable
                       placeholder="请选择"
                       remote
                       style="width: 63%"
                       size="mini"
                       v-model="formModel.fromtp">
              <el-option :key="item.value"
                         :label="item.label"
                         :value="item.value"
                         v-for="item in searchModel.fromTpOptions">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="查询结果：">
            <el-select class="selector"
                       clearable
                       placeholder="请选择"
                       remote
                       style="width: 63%"
                       size="mini"
                       v-model="formModel.chkRet">
              <el-option :key="item.value"
                         :label="item.label"
                         :value="item.value"
                         v-for="item in searchModel.chkRetOptions">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="运营商：">
            <el-select class="selector"
                       clearable
                       placeholder="请选择"
                       remote
                       style="width: 63%"
                       size="mini"
                       v-model="formModel.teleTp">
              <el-option :key="item.value"
                         :label="item.label"
                         :value="item.value"
                         v-for="item in searchModel.teleTpOptions">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20"
              v-if="advanceSearchFlag">
        <el-col :span="8">
          <el-form-item label="流水号：">
            <el-input v-model="formModel.reqNo"
                      size="mini"
                      style="width: 63%"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="机构号：">
            <el-input v-model="formModel.orgNo"
                      size="mini"
                      style="width: 63%"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="渠道号：">
            <el-input v-model="formModel.chnlNo"
                      size="mini"
                      style="width: 63%"></el-input>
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
                   icon="fa fa-serch"
                   @click="getDataFirstPage">
          搜索
        </el-button>
        <el-button size="mini"
                   :icon="advarceIconClass"
                   @click="toggleAdvanceSearch"> 展开</el-button>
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
                 :column-config="{ resizable: true }"
                 :export-config="{}"
                 :sort-config="{
          defaultSort: { field: 'lasttime', order: 'desc' },
          trigger: 'cell',
        }"
                 :tooltip-config="{ theme: 'light' }"
                 empty-text="暂无数据"
                 @cell-dblclick="cellDBLClickEvent"
                 :data="tableData"
                 v-loading="loading"
                 @checkbox-change="selectChangeEvent"
                 @checkbox-all="selectChangeEvent">
        <vxe-table-column v-for="(column, index) in tableColumnList"
                          :key="index"
                          :formatter="column.field === 'fromtp' ? statusFormatter : null"
                          v-bind="column">
          <template v-slot="{ row }"
                    v-if="column.field == 'fromtp'">
            <span v-if="row.fromtp == '1'">页面</span>
            <span v-else-if="row.fromtp == '2'">接口</span>
            <span v-else>{{ row.fromtp }}</span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'orgno'">
            <span style="color: #1c84c6; cursor: pointer; text-align: center"
                  :title="branchchange(row.orgno)">{{ row.orgno }}</span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'qrytp'">
            <span v-if="row.qrytp == '1'">计费</span>
            <span v-else-if="row.qrytp == '2'">不计费</span>
            <span v-else>{{ row.qrytp }}</span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'rspcode'">
            <span v-if="row.rspcode == '00'">查询成功</span>
            <span v-else-if="row.rspcode == '01'">XXX、XXX参数不能为空</span>
            <span v-else-if="row.rspcode == '02'">xxx、xxxx格式传递出错应该是XXX应该是XXXXX格式</span>
            <span v-else-if="row.rspcode == '03'">服务端错误</span>
            <span v-else-if="row.rspcode == '04'">时间误差在正负20分钟以内，当前发送的连接已超时</span>
            <span v-else-if="row.rspcode == '09'">机构验证出错</span>
            <span v-else-if="row.rspcode == '10'">ip无权限访问本接口</span>
            <span v-else-if="row.rspcode == '11'">机构密钥错误</span>
            <span v-else-if="row.rspcode == '13'">余额不足</span>
            <span v-else-if="row.rspcode == '14'">查无记录</span>
            <span v-else-if="row.rspcode == '15'">序列号重复</span>
            <span v-else-if="row.rspcode == '18'">运营商未授权</span>
            <span v-else-if="row.rspcode == '-1'">运营商未授权</span>
            <span v-else>{{ row.rspcode }}</span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'chkret'">
            <span v-if="row.chkret == '00'">手机号、证件号、姓名均一致</span>
            <span v-else-if="row.chkret == '01'">手机号一致，证件号和姓名不一致</span>
            <span v-else-if="row.chkret == '02'">手机号和证件号一致，姓名不一致</span>
            <span v-else-if="row.chkret == '03'">手机号和姓名一致，证件号不一致</span>
            <span v-else>{{ row.chkret }}</span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'teletp'">
            <span v-if="row.teletp == '1'">中国电信</span>
            <span v-else-if="row.teletp == '2'">中国联通</span>
            <span v-else-if="row.teletp == '3'">中国移动</span>
            <span v-else>{{ row.teletp }}</span>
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

    <trijournal-dialog ref="phaccmapDialog"
                       :id="dialogId"
                       :detailForms="detailForm"
                       :visible.sync="dialogVisible"
                       @get-data="getDataFirstPage"></trijournal-dialog>
  </div>
</template>

  <script>
import XEUtils from "xe-utils";
import trijournalDialog from "./components/trijournalDialog.vue";
import { getEntpNoLst } from "@/utils/commonRequests";
import { check_query } from "@/api/checkapi"

export default {
  name: "trijournal",
  components: { trijournalDialog },
  computed: {
    // 删除按钮是否不能使用
    delDisable () {
      let data = this.selectTableData;
      if (data.length == 0) {
        return true;
      }
      return false;
    },
    // 发送机构格式转换 add by zhy 20230829
    branchchange (data) {
      const map = new Map();
      this.customerListOptions.forEach(item => {
        map.set(item.value, item.label);
      });
      return (data) => {
        return map.get(data) || data;
      }
    }
  },
  data () {
    var that = this;
    return {
      tablePage: {
        currentPage: 1,
        pageSize: 10,
      },
      totalResult: 0,
      allTableData: [],
      selectTableData: [],
      tableData: [],
      tableColumnList: [
        {
          type: 'checkbox',
          width: '40px'
        },
        {
          field: "fromtp",
          title: "来源类型",
          visible: false,
          'max-width': '50px'
        },
        {
          field: "orgno",
          title: "机构号",
          'max-width': '50px'
        },
        {
          field: "chnlno",
          title: "渠道号",
          visible: false,
          'max-width': '50px'
        },
        {
          field: "reqno",
          title: "流水号",
          visible: false,
          'min-width': '150px'
        },
        {
          field: "phone",
          title: "手机号",
          width: '110px'
        },
        {
          field: "idno",
          title: "身份证号",
          width: '140px'
        },
        {
          field: "idnm",
          title: "姓名",
          'max-width': '50px'
        },
        {
          field: "qrytp",
          title: "查询方式",
          'max-width': '70px'
        },
        {
          field: "sbmttime",
          title: "请求时间",
          width: '140px'
        },
        {
          field: "donetime",
          title: "响应时间",
          width: '140px'
        },
        {
          field: "rspcode",
          title: "查询状态",
          'max-width': "70px",
        },
        {
          field: "chkret",
          title: "返回结果",
          'min-width': '160px'
        },
        {
          field: "teletp",
          title: "运营商",
          'max-width': '70px'
        },
        {
          field: "remark",
          title: "备注",
          visible: false,
          'max-width': '70px'
        }
      ],
      formModel: {
        orgNo: "",
        telNo: "",
        chnlNo: "",
        bgdate: "",
        eddate: "",
        idNm: "",
        idNo: "",
        qryTp: "",
        fromtp: "",
        reqNo: "",
        chkRet: "",
        teleTp: "",
      },
      customerListOptions: [],  //网点机构翻译数据
      daterange: [],
      loading: false,
      searchModel: {
        qryTpOptions: [
          { value: "1", label: "计费" },
          { value: "2", label: "不计费" },
        ],
        fromTpOptions: [
          { value: "1", label: "页面" },
          { value: "2", label: "接口" },
        ],
        chkRetOptions: [
          { value: "00", label: "手机号、证件号、姓名均一致" },
          { value: "01", label: "手机号一致，证件号和姓名不一致" },
          { value: "02", label: "手机号和证件号一致，姓名不一致" },
          { value: "03", label: "手机号和姓名一致，证件号不一致" },
        ],
        rspcodeOptions: [
          { value: "00", label: "查询成功" },
          { value: "01", label: "XXX、XXX参数不能为空" },
          { value: "02", label: "xxx、xxxx格式传递出错应该是XXX应该是XXXXX格式" },
          { value: "03", label: "服务端错误" },
          { value: "04", label: "时间误差在正负20分钟以内，当前发送的连接已超时" },
          { value: "09", label: "机构验证出错" },
          { value: "10", label: "ip无权限访问本接口" },
          { value: "11", label: "机构密钥错误" },
          { value: "13", label: "余额不足" },
          { value: "14", label: "查无记录" },
          { value: "15", label: "序列号重复" },
          { value: "18", label: "运营商未授权" },
          { value: "-1", label: "运营商未授权" }
        ],
        teleTpOptions: [
          { value: "1", label: "中国电信" },
          { value: "2", label: "中国联通" },
          { value: "3", label: "中国移动" },
        ],
      },

      showModel: {
        advanceSearchFlag: false,
        adletceIconClass: "fa fa-chevron-circle-down",
      },
      searchModelpage: {
        customerOptions: [],
        matchRes: [],                    //搜索出的结果集
        offset: 15,                       //起始值
        limit: 15,                       //每页个数
      },
      advanceSearchFlag: false,         //展开条件显示隐藏
      advarceIconClass: 'fa fa-chevron-circle-down',              //展开条件按钮图标
      dialogId: '',
      dialogVisible: false,
      detailForm: {}
    }
  },
  async mounted () {
    const now = new Date(); // 当前日期
    const year = now.getFullYear(); // 当前年份
    const month = now.getMonth(); // 当前月份（注意：月份从0开始）
    const startDate = new Date(year, month, 1); // 设置为当月第一天
    startDate.setHours(0, 0, 0, 0); // 设置为00:00:00
    const endDate = new Date(); // 新的结束时间
    endDate.setHours(now.getHours(), now.getMinutes(), now.getSeconds()); // 设置时分秒与当前时间一致
    this.formModel.bgdate = startDate; // 开始时间
    this.formModel.eddate = endDate; // 结束时间
    await this.getData();
    await this.getOrgList();
  },
  methods: {
    //当vxe-table组件导出时状态没翻译 add by zhy 20231107
    statusFormatter ({ cellValue }) {
      if (cellValue == 1) {
        return '页面';
      } else {
        return '接口';
      }
    },
    //展开
    toggleAdvanceSearch () {
      this.advanceSearchFlag = !this.advanceSearchFlag
      if (!this.advanceSearchFlag) {
        this.advarceIconClass = 'fa fa-chevron-circle-down'
      } else {
        this.advarceIconClass = 'fa fa-chevron-circle-up'
      }
    },
    /* 双击弹窗 */
    cellDBLClickEvent ({ row }) {
      this.dialogId = row.id;
      this.dialogVisible = true;
      this.detailForm = row
    },
    /* 获取表格数据 */
    async getData () {
      this.loading = true;
      let that = this
      let cond = {};
      cond.TrxCode = 'getRjctCnt';
      cond.pageno = that.tablePage.currentPage;
      cond.pagesize = that.tablePage.pageSize;
      cond.bgdate = this.formmatetime(that.formModel.bgdate);
      cond.eddate = this.formmatetime(that.formModel.eddate);
      cond.reqType = 2
      // if (that.formModel.telNo) {
      //   cond.telNo = that.formModel.telNo;
      // }
      if (that.formModel.telNo) {
        const phonePattern = /^1[3456789]\d{9}$/; // 定义手机号正则表达式
        if (phonePattern.test(this.formModel.telNo)) { // 使用 test() 方法判断手机号是否符合正则表达式
          cond.telNo = this.formModel.telNo;
        } else {
          this.$message.error('请输入正确的手机号！')
          this.loading = false;
          return false;
        }
      }
      if (that.formModel.idNm) {
        cond.idNm = that.formModel.idNm;
      }
      if (that.formModel.idNo) {
        cond.idNo = that.formModel.idNo;
      }
      if (that.formModel.qryTp) {
        cond.qryTp = that.formModel.qryTp;
      }
      if (that.formModel.fromtp) {
        cond.fTp = that.formModel.fromtp;
      }
      if (that.formModel.orgNo) {
        cond.orgNo = that.formModel.orgNo;
      }
      if (that.formModel.chnlNo) {
        cond.chnlNo = that.formModel.chnlNo;
      }
      if (that.formModel.reqNo) {
        cond.reqNo = that.formModel.reqNo;
      }
      if (that.formModel.chkRet) {
        cond.chkRet = that.formModel.chkRet;
      }
      if (that.formModel.teleTp) {
        cond.teleTp = that.formModel.teleTp;
      }
      await check_query(cond).then(async (res) => {
        if (res.rspcode == "00000") {
          that.tableData = res.data
          that.totalResult = Number(res.totalnum)
        }
        //  else {
        //   this.$message.error(res.rspmsg);
        // }
        this.loading = false;
      });
    },
    /* 表格选择事件 */
    selectChangeEvent () {
      this.selectTableData = this.$refs.xTable.getCheckboxRecords();
    },
    // 切换页数事件
    async handlePageChange ({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      await this.getData();
    },
    // 回到第一页搜索
    async getDataFirstPage () {
      this.searchVal = "";
      this.tablePage.currentPage = 1;
      this.getData();
    },

    //获取机构列表 add by zhy 20230718
    async getOrgList () {
      await getEntpNoLst().then(res => {
        this.entpLst = res
        this.customerListOptions = res
      })
    },
    //时间格式转换 add by zhy 20230728
    formmatetime (data) {
      const date = new Date(data);
      const year = date.getFullYear(); // 年份
      const month = ("0" + (date.getMonth() + 1)).slice(-2); // 月份，注意要加 1，并补零
      const day = ("0" + date.getDate()).slice(-2); // 日，补零
      const hours = ("0" + date.getHours()).slice(-2); // 小时，补零
      const minutes = ("0" + date.getMinutes()).slice(-2); // 分钟，补零
      const seconds = ("0" + date.getSeconds()).slice(-2); // 秒，补零
      const formattedDate = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
      return formattedDate;
    },
    /* 二批次-新增监控起始时间 */
    changeBgdate () {
      var that = this;
      var newdate = new Date().format("yyyyMMdd");
      var newTime = new Date(this.bgvalue).format("hhmmss");
      if (new Date(this.formModel.bgdate).format("yyyyMMdd") != newdate && new Date(this.formModel.bgdate).format("hhmmss") == newTime) {
        this.formModel.bgdate = new Date(this.formModel.bgdate).format("yyyy-MM-dd") + " 00:00:00";
      }
    },
  },
};
</script>

  <style scoped>
.mocditem {
  margin-bottom: unset;
}
.trijournal .el-form-item {
  margin-bottom: 0px;
}
#searchform >>> .el-form-item__label {
  font-size: 12px !important;
}

#searchform >>> .el-form-item--mini.el-form-item {
  margin-bottom: 0px;
}
</style>
