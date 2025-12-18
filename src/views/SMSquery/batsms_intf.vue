<template>
  <div class="app-container">
    <el-form id="searchform"
             label-width="80px">
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item label="状态：">
            <el-select clearable
                       filterable
                       placeholder="请选择"
                       size="mini"
                       style="width: 80%;"
                       v-model="formModel.status">
              <el-option :key="item.value"
                         :label="item.label"
                         :value="item.value"
                         v-for="item in statusLstOption">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="交易日期：">
            <el-date-picker v-model="daterange"
                            size="mini"
                            :clearable="false"
                            :editable="false"
                            type="daterange"
                            style="width: 80%"
                            value-format="yyyy-MM-dd"
                            placeholder="选择日期范围"
                            :picker-options="showModel.pickerOptions"></el-date-picker>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="批次号：">
            <el-input style="width:80%"
                      size="mini"
                      v-model="formModel.reqno"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20"
              v-show="showModel.advanceSearchFlag">
        <el-col :span="8">
          <el-form-item label="系统渠道：">
            <el-select clearable
                       filterable
                       size="mini"
                       placeholder="请选择"
                       style="width:80%;"
                       v-model="formModel.inchnl">
              <el-option :key="item.value"
                         :label="item.label"
                         :value="item.value"
                         v-for="item in showModel.minChnlListOptions">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="业务渠道：">
            <el-select clearable
                       filterable
                       size="mini"
                       placeholder="请选择"
                       style="width:80%;"
                       v-model="formModel.bcode">
              <el-option :key="item.value"
                         :label="item.label"
                         :value="item.value"
                         v-for="item in inchnlLists">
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
          <el-button size="mini"
                     :icon="toggleAdvanceIcon"
                     @click="toggleAdvanceSearch">
            展开
          </el-button>
          <el-button style="display: inline-block"
                     type="primary"
                     size="mini"
                     icon="fa fa-clock-o"
                     @click="timingLst">
            定时发送列表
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
                 v-loading="loading">
        <vxe-table-column v-for="(column, index) in asmsqueueLists"
                          :key="index"
                          v-bind="column">
          <template v-slot="{ row }"
                    v-if="column.field == 'trxdate'">
            <span>{{ formartDateTimeWithWidth(row.trxdate) }}</span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'ttlcnt'">
            <span>{{row.ttlcnt}}/{{ row.ilgcnt }}</span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'sucCnt'">
            <div v-if="row.smscnt > 0">
              <div v-if="row.rfailcnt == 0"
                   @click="checkLook(row)"
                   style="display:flex;align-items: center;">
                <div title="点击查看已提交短信"
                     style="cursor: pointer;color:#337ab7;">{{ row.smscnt }}</div>
                <div>
                  /{{ row.rfailcnt }}
                </div>
              </div>
              <div v-else
                   style="display:flex;align-items: center;">
                <div @click="checkLook2(row)"
                     style="cursor: pointer;color:#337ab7;">
                  {{ row.smscnt+'/' }}
                </div>
                <div @click="checkLook3(row)"
                     style="cursor: pointer;color:#337ab7;">{{ + row.rfailcnt }}</div>
              </div>
            </div>
            <div v-else>
              <div v-if="row.rfailcnt == 0">
                <span>{{row.smscnt + '/' + row.rfailcnt}}</span>
              </div>
              <div v-else
                   style="display:flex;align-items: center;">
                <div>{{row.smscnt + '/' }}</div>
                <div @click="smscntclick(row)"
                     style="cursor: pointer;color:#337ab7;">{{+row.rfailcnt}}</div>
              </div>
            </div>
          </template>
          <template v-slot="{row}"
                    v-else-if="column.field == 'lasttime'">
            {{ formataTime(row.lasttime) }}
          </template>
          <template v-slot="{row}"
                    v-else-if="column.field == 'inchnl'">
            <span style="color:#337ab7;cursor: pointer;"
                  :title="inchnlListmatter(row.inchnl)">{{ row.inchnl }}</span>
          </template>
          <template v-slot="{row}"
                    v-else-if="column.field == 'bcode'">
            <span style="color:#337ab7;cursor: pointer;"
                  :title="BcodeListmatter(row.bcode)">{{ row.bcode }}</span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'status'">
            <span v-if="row.status == '0'">待处理</span>
            <span v-else-if="row.status == '1'"
                  style="color:#DEA726">处理中</span>
            <span v-else-if="row.status == '2'"
                  style="color:#1ab394">已处理</span>
            <span v-else-if="row.status == '3'"
                  style="color:#ed5666">MD5校验异常</span>
            <span v-else-if="row.status == '4'"
                  style="color:#ed5666">批次号重复</span>
            <span v-else-if="row.status == '7'"
                  style="color:#ed5666">FTP处理异常</span>
            <span v-else-if="row.status == '9'"
                  style="color:#ed5666">异常</span>
            <span v-else-if="row.status == 'x'"
                  style="color:#DEA726">接收中</span>
            <span v-else>{{row}}</span>
          </template>
        </vxe-table-column>
      </vxe-table>
      <!-- 表格分页器 -->
      <vxe-pager v-show="tablePage.totalResult>0"
                 size="mini"
                 :layouts="['Sizes', 'Total']"
                 :current-page.sync="tablePage.currentPage"
                 :page-size.sync="tablePage.pageSize"
                 :total="tablePage.totalResult"
                 @page-change="handlePageChange"
                 style="float: left">
      </vxe-pager>
      <vxe-pager v-show="tablePage.totalResult>0"
                 align="right"
                 size="mini"
                 :current-page="tablePage.currentPage"
                 :page-size="tablePage.pageSize"
                 :total="tablePage.totalResult"
                 :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump']"
                 @page-change="handlePageChange">
      </vxe-pager>
    </el-form>
    <transmissionDialog :visible.sync="dialogFormVisible"></transmissionDialog>
  </div>

</template>

<script>
import { getlst } from "@/api/SMSquery";
import { getlst as getBusscodelst } from "@/api/Busscode";
import asmsDialog from "./components/asmsDialog.vue";
import { getinchList } from "@/api/commonApi";
import transmissionDialog from "./components/transmissionDialog.vue";

export default {
  name: "batsms_intf",
  components: { asmsDialog, transmissionDialog },
  computed: {
    formatDateTimebat () {
      return (data) => {
        if (data) {
          return data.replace(/^(\d{4})(\d{2})(\d{2}):(\d{2})(\d{2})(\d{2})(\d{3})$/, "$1-$2-$3 $4:$5:$6");
        }
      }
    },
    // 更多条件的图标
    toggleAdvanceIcon () {
      if (this.showModel.advanceSearchFlag) {
        return "fa fa-chevron-circle-up";
      } else {
        return "fa fa-chevron-circle-down";
      }
    },
  },
  data () {
    return {
      formModel: {
        custno: '',
        phone: '',
        reqno: '',
        status: '',
        inchnl: '', // 系统渠道 add by fqf 20210419
      },
      customerListOptions: [],
      daterange: [],
      statusLstOption: [
        { label: '接收中', value: 'x' },
        { label: '待处理', value: '0' },
        { label: '处理中', value: '1' },
        { label: '已处理', value: '2' },
        { label: 'MD5校验异常', value: '3' },
        { label: '批次号重复', value: '4' },
        { label: 'FTP处理异常', value: '7' },
        { label: '异常', value: '9' },
      ],
      loading: false,
      showModel: {
        /* 新增页面中的渠道管理数据 add by fqf 20210419 */
        minChnlListOptions: [],
        advanceSearchFlag: false,
      },
      tableData: [],
      asmsqueueLists: [
        {
          field: 'intfin',
          title: '接入接口',
          sortable: false,

        }, {
          field: 'remoteip',
          title: '接入IP',
          sortable: false,
        },
        // 去除短信账号、机构编号 del by czd 2020/6/17
        // {
        //     field: 'custno',
        //     title: '短信账号',
        //     sortable: false,
        //     formatter: function (data, row) {
        //         for (var i = 0; i < vm.customerListOptions.length; i++) {
        //             if (vm.customerListOptions[i].value === data) {
        //                 return "<a title='" + vm.customerListOptions[i].label + "'>" + data + "</a>";
        //             }
        //         }
        //         return data;
        //     }
        // },{
        //     field: 'deptid',
        //     title: '机构编码',
        //     sortable: false,
        //     visible: false,
        // },
        {
          field: 'inchnl',
          title: '系统渠道',
        },
        {
          field: 'bcode',
          title: '业务渠道',
        },
        {
          field: 'status',
          title: '状态',
          sortable: false,
        }, {
          field: 'reqno',
          title: "批次号",
          width: '200px'
        }, {
          field: 'filenm',
          title: '文件名',
        }, {
          field: 'trxdate',
          title: '交易日期',
        },
        {
          field: 'ttlcnt',
          title: '总数/错误',
          sortable: false,
        }, {
          field: 'sucCnt',
          title: '提交成功/失败',   //合并提交成功失败 add by gdc 20190829
          sortable: false,
          width: 100
        },
        {
          field: 'lasttime',
          title: '最后更新时间',
          width: 160
        }, {
          field: 'remark',
          title: '备注',
          visible: false,
        }
      ],
      // 表格相关
      tablePage: {
        currentPage: 1, // 第几页
        pageSize: 10, // 一页显示几条
        totalResult: 0,
      },
      isMouseOver: false,
      dialogFormVisible: false,
      inchnlLists: []
    }
  },
  async mounted () {
    /* 初始化时间 */
    var dateNow = new Date();
    var date = {
      year: dateNow.getFullYear(),
      month: dateNow.getMonth() + 1,
      day: dateNow.getDate(),
    };
    this.formModel.edtime = date.year + "-" + (date.month >= 10 ? date.month : "0" + date.month) + "-" + (date.day >= 10 ? date.day : "0" + date.day); // 结束时间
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
    this.getData()
    this.getinchList()
    this.inchnlList()
  },
  methods: {
    //回到第一页搜索
    getDataFirstPage () {
      this.tablePage.currentPage = 1;
      this.getData();
    },
    // 切换页数事件
    async handlePageChange ({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      await this.getData();
    },
    //获取表格数据
    async getData () {
      let params = {}
      params.bgtime = this.daterange[0].split("-").join("");
      params.edtime = this.daterange[1].split("-").join("");
      params.pageno = this.tablePage.currentPage;
      params.pagesize = this.tablePage.pageSize;
      if (this.formModel.status) params.status = this.formModel.status
      if (this.formModel.reqno) params.reqno = this.formModel.reqno
      if (this.formModel.inchnl) params.inchnl = this.formModel.inchnl
      if (this.formModel.bcode) params.bcode = this.formModel.bcode
      this.loading = true
      await getlst(params).then(res => {
        this.tableData = res.data
        this.tablePage.totalResult = Number(res.totalnum)
      })
      this.loading = false
    },
    // 更多条件操作
    toggleAdvanceSearch () {
      this.showModel.advanceSearchFlag = !this.showModel.advanceSearchFlag;
    },
    //获取系统渠道
    getinchList () {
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
        this.showModel.minChnlListOptions = res.data
      })
    },
    // 时间格式转换
    formartDateTimeWithWidth (data) {
      const formattedDateString = `${data.substr(0, 4)}-${data.substr(4, 2)}-${data.substr(6, 2)}`;
      return formattedDateString;
    },
    //点击查看已提交短信
    checkLook (row) {
      this.$router.replace({ path: '/mtquery', query: { trxdate: row.trxdate, reqno: row.reqno } });
    },
    //点击查看已提交短信
    checkLook2 (row) {
      this.$router.replace({ path: '/mtquery', query: { trxdate: row.trxdate, reqno: row.reqno } });
    },
    //点击查看已提交短信
    checkLook3 (row) {
      this.$router.replace({ path: '/submitfailquery', query: { reqno: row.reqno, bgtime: row.trxdate, edtime: row.trxdate } });
    },
    //时间转换
    formataTime (strDate) {
      if (strDate) {
        if (strDate.length == 18) {
          return strDate.replace(/^(\d{4})(\d{2})(\d{2}):(\d{2})(\d{2})(\d{2})(\d{3})$/, "$1-$2-$3 $4:$5:$6");
        } else {
          return strDate.replace(/^(\d{4})(\d{2})(\d{2}):(\d{2})(\d{2})(\d{2})$/, "$1-$2-$3 $4:$5:$6");
        }
      }
      return strDate;
    },
    //跳转定时发送列表 add by zhy 2030707
    timingLst () {
      this.dialogFormVisible = true
    },
    //转换系统渠道格式 add by zhy 20230731
    inchnlListmatter (data) {
      for (var i = 0; i < this.showModel.minChnlListOptions.length; i++) {
        if (data == this.showModel.minChnlListOptions[i].value) {
          return this.showModel.minChnlListOptions[i].label;
        }
      }
    },
    //新增业务渠道 add by zhy 20230731
    inchnlList () {
      getBusscodelst().then(res => {
        res.data.forEach((item, index) => {
          item.value = item.bcode
          item.label = `${item.bcode} - ${item.bcodenm}`
        })
        this.inchnlLists = res.data
      })
    },
    //转换业务渠道格式 add by zhy 20230731
    BcodeListmatter (data) {
      for (var i = 0; i < this.inchnlLists.length; i++) {
        if (data == this.inchnlLists[i].value) {
          return this.inchnlLists[i].label;
        }
      }
    },
    smscntclick (row) {
      this.$router.replace({
        path: '/submitfailquery',
        query: { reqno: row.reqno, bgtime: row.trxdate, edtime: row.trxdate }
      })
    }
  }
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
</style>
