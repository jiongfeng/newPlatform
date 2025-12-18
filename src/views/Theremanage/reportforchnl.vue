<template>
  <div class="app-container">
    <el-row>
      <el-form id="searchform"
               label-width="80px">
        <el-row>
          <el-col :span="8">
            <el-form-item label="渠道号：">
              <el-select clearable
                         filterable
                         size="mini"
                         placeholder="请选择"
                         style="width:80%"
                         v-model="searchform.chnlcode">
                <el-option :key="item.value"
                           :label="item.label"
                           :value="item.value"
                           v-for="item in showModel.ChanListOption">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="提交时间："
                          prop="daterange">
              <el-date-picker v-model="showModel.daterange"
                              type="daterange"
                              size="mini"
                              :clearable="false"
                              :editable="false"
                              range-separator="至"
                              start-placeholder="开始日期"
                              end-placeholder="结束日期"
                              value-format="yyyy-MM-dd"
                              :picker-options="showModel.pickerOptions"
                              style="width: 80%;"></el-date-picker>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>

      <vxe-toolbar>
        <template v-slot:buttons>
          <el-button-group>
            <el-button type="primary"
                       icon="fa fa-search"
                       size="mini"
                       @click="getDataFirstPage"> 搜索</el-button>
          </el-button-group>
          <el-button-group style="margin-left: 10px;margin-right: 10px;">
            <el-button :type="searchform.sumType == 'day' ? 'success' : 'primary'"
                       size="mini"
                       icon="fa fa-cubes"
                       @click="getDayLst"> 日统计</el-button>
            <el-button :type="searchform.sumType == 'month' ? 'success' : 'primary'"
                       size="mini"
                       icon="fa fa-database"
                       @click="getMonLst"> 月统计
            </el-button>
            <el-button :type="searchform.sumType == 'year' ? 'success' : 'primary'"
                       size="mini"
                       icon="fa fa-yelp"
                       @click="yearsearch"> 年统计
            </el-button>
          </el-button-group>
          <el-button-group>
            <el-button type="primary"
                       size="mini"
                       icon="fa fa-file-excel-o"
                       @click="excelExport"> 条件导出</el-button>
          </el-button-group>
        </template>
      </vxe-toolbar>
      <div>
        <div>
          <vxe-grid highlight-hover-row
                    size="mini"
                    border
                    row-key
                    show-overflow
                    stripe
                    round
                    auto-resize
                    ref="xTable1"
                    row-id="id"
                    :column-config="{ resizable: true }"
                    :export-config="{}"
                    :tooltip-config="{ theme: 'light' }"
                    empty-text="暂无数据"
                    :columns="tableColumnList"
                    :data="tableData"
                    v-loading="loading">
          </vxe-grid>
        </div>
        <!-- 表格分页器 -->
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
    </el-row>
    <lnch-rds-ag-dialog ref="lnchRdsAgDialog"
                        :options="lnchRdsAgDialogOptions"
                        :visible.sync="lnchRdsAgDialogVisible"></lnch-rds-ag-dialog>
  </div>
</template>

<script>

import { CheckgetCheckSt } from "@/api/checkapi";
import lnchRdsAgDialog from "@/views/statistics/components/lnchRdsAgDialog";
import store from "@/store";
import { exportCheckSts_query } from "@/utils/url";
import { getinchList } from "@/api/commonApi";

export default {
  name: "reportforchnl",
  components: { lnchRdsAgDialog },
  data () {
    let that = this
    return {
      tableData: [],
      tableColumnList: [
        {
          field: 'date',
          title: '日期',
          colspan: 1,
          align: "center",
          rowspan: 2,
          formatter: (value, row, index) => {
            return that.trxDateFormat(value.cellValue)
          },
        },
        {
          field: 'chnlcode',
          title: '渠道名称',
          colspan: 1,
          align: "center",
          rowspan: 2,
        },
        {
          title: "三要素验证",
          align: "center",
          children: [
            {
              field: 'tevcnt',
              align: "center",
              title: '请求次数',
            },
            {
              field: 'tevfeecnt',
              align: "center",
              title: '计费次数',
            }
          ]
        },
        {
          title: "手机号状态",
          align: "center",
          children: [
            {
              field: 'phstatchkcnt',
              align: "center",
              title: '请求次数',
            },
            {
              field: 'phstatchkfeecnt',
              align: "center",
              title: '计费次数',
            }
          ]
        },
        {
          title: "二次卡验证",
          align: "center",
          children: [
            {
              field: 'b2ndsellchkcnt',
              align: "center",
              title: '请求次数',
            },
            {
              field: 'b2ndsellchkfeecnt',
              align: "center",
              title: '计费次数',
            }
          ]
        },
      ],
      loading: false,
      //总条目数
      tablePage: {
        currentPage: 1,
        pageSize: 10,
      },
      totalResult: 0,
      //当前页数
      searchform: {
        stsType: 2,
        sumType: 'day',
        sorcTp: '',
        chnlcode: ''
      },
      showModel: {
        entpList: [],
        daterange: [new Date(), new Date()],
        pickerOptions: {
          // 日期选择范围控制
          disabledDate (time) {
            return time.getTime() > Date.now();
          },
        },
        entpNoOptions: [],
        ChanListOption: []
      },
      lnchRdsAgDialogVisible: false,
      lnchRdsAgDialogOptions: {},
      entpFormVisible: false,
      sorcTpOptions: [
        { value: "1", label: "页面请求" },
        { value: "2", label: "接口请求" },
      ],
      totaldata: []
    }
  },
  async mounted () {
    const currentDate = new Date();
    currentDate.setDate(1);
    const dateObj = new Date(currentDate);
    const year = dateObj.getFullYear();
    const month = dateObj.getMonth() + 1;
    const day = dateObj.getDate();
    const formattedDate = `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
    const data = new Date()
    const year1 = data.getFullYear();
    const month1 = data.getMonth() + 1;
    const day1 = data.getDate();
    const formattedDate1 = `${year1}-${month1.toString().padStart(2, '0')}-${day1.toString().padStart(2, '0')}`;
    this.showModel.daterange[0] = formattedDate
    this.showModel.daterange[1] = formattedDate1
    const newDaterange = [...this.showModel.daterange]; // 创建一个新的数组并复制值
    this.showModel.daterange = newDaterange; // 将新数组赋给 this.showModel.daterange
    await this.getinchList()
    setTimeout(() => {
      this.getData()
    }, 100);
  },
  methods: {
    getDataFirstPage () {
      this.tablePage.currentPage = 1;
      this.getData()
    },
    //日统计
    getDayLst () {
      this.tablePage.currentPage = 1
      this.searchform.sumType = 'day'
      this.getData()
    },
    //  月统计
    getMonLst () {
      this.tablePage.currentPage = 1
      this.searchform.sumType = 'month'
      this.getData()
    },
    //年统计
    yearsearch () {
      this.tablePage.currentPage = 1
      this.searchform.sumType = 'year'
      this.getData()
    },
    timeformatter (data) {
      const date = new Date(data);
      const year = date.getFullYear();
      const month = (date.getMonth() + 1).toString().padStart(2, "0");
      const day = date.getDate().toString().padStart(2, "0");
      const formattedDate = `${year}${month}${day}`;
      return formattedDate;
    },
    // 导出
    excelExport () {
      var bgdate = this.timeformatter(this.showModel.daterange[0]);
      var eddate = this.timeformatter(this.showModel.daterange[1]);
      var stsType = this.searchform.stsType;
      var sumType = this.searchform.sumType;
      var chnlCode = this.searchform.chnlcode;
      if (this.totaldata) {
        window.location.href = exportCheckSts_query + "?bgdate=" + bgdate + "&eddate=" + eddate + "&chnlCode=" + chnlCode + "&stsType=" + stsType + "&sumType=" + sumType + "&token=" + encodeURIComponent(store.getters.token);
      } else {
        this.$message.error('报表无数据');
      }
    },
    // 切换页数事件
    async handlePageChange ({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      await this.getData();
    },
    async getData () {
      // this.loading = true
      let params = {}
      params.pageno = this.tablePage.currentPage
      params.pagesize = this.tablePage.pageSize
      params.bgdate = this.showModel.daterange[0].replace(/-/g, '');
      params.eddate = this.showModel.daterange[1].replace(/-/g, '');
      if (this.searchform.sumType) params.sumType = this.searchform.sumType
      params.stsType = this.searchform.stsType
      params.chnlCode = this.searchform.chnlcode
      params.reqType = this.searchform.reqType
      if (this.searchform.sorcTp) params.sorcTp = this.searchform.sorcTp
      const res = await CheckgetCheckSt(params)
      if (res.rspcode == "00000") {
        this.totalResult = Number(res.totalnum)
        for (var i = 0; i < this.showModel.ChanListOption.length; i++) {
          for (var j = 0; j < res.data.length; j++) {
            if (res.data[j].chnlcode !== '*') {
              if (this.showModel.ChanListOption[i].value == res.data[j].chnlcode) {
                res.data[j].chnlcode = this.showModel.ChanListOption[i].label;
              }
            }
          }
        }
        this.tableData = res.data
        this.totaldata = res.data[res.data.length - 1];
      }
      // else {
      //   this.$message.error(res.rspmsg)
      // }
      // this.loading = false
    },
    //获取渠道列表 add by zhy 20230718
    getinchList () {
      getinchList().then(res => {
        res.data.forEach((item, index) => {
          item.value = item.inchnl
          item.label = item.inchnl + '-' + item.inchnlnm
        })
        this.showModel.ChanListOption = res.data
      })
    },
    //日期格式转换 add by zhy 20231011
    trxDateFormat (data) {
      if (this.searchform.sumType == "day") {
        return data.replace(/^(\d{4})(\d{2})(\d{2})$/, "$1-$2-$3");
      } else {
        return data.replace(/^(\d{4})(\d{2})$/, "$1-$2");
      }
    }
  },
}
</script>


<style scoped>
>>> .row--current {
  background-color: rgb(250, 236, 216) !important;
}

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
.custom-select .el-input__suffix {
  display: none;
}
.custom-select .el-input__prefix {
  right: 5%;
}
</style>