<template>
  <div class="app-container">
    <el-row>
      <el-form id="searchform"
               label-width="80px">
        <el-row :gutter="20">
          <el-col :span="8">
            <!-- <el-form-item label="开始时间："
                          prop="channelno">
              <el-date-picker v-model="searchform.bgtime"
                              type="date"
                              size="mini"
                              placeholder="选择日期"
                              :editable="false"
                              :clearable="false">
              </el-date-picker>

            </el-form-item> -->
            <el-form-item label="日期："
                          prop="daterange">
              <el-date-picker v-model="showModel.daterange"
                              type="daterange"
                              size="mini"
                              :clearable="false"
                              :editable="false"
                              range-separator="至"
                              start-placeholder="开始日期"
                              end-placeholder="结束日期"
                              :picker-options="showModel.pickerOptions"
                              style="width: 80%;"></el-date-picker>
            </el-form-item>
          </el-col>
          <!-- <el-col :span="8">
            <el-form-item label="结束时间："
                          prop="custno">
              <el-date-picker v-model="searchform.edtime"
                              type="date"
                              size="mini"
                              placeholder="选择日期"
                              :editable="false"
                              :clearable="false">
              </el-date-picker>
            </el-form-item>
          </el-col> -->
        </el-row>
      </el-form>
      <vxe-toolbar>
        <template v-slot:buttons>
          <el-button type="primary"
                     icon="fa fa-search"
                     size="mini"
                     @click="getDataFirstPage"> 搜索</el-button>
          <el-button type="primary"
                     icon="fa fa-trash-o"
                     size="mini"
                     @click="cleardata"> 重置条件</el-button>
        </template>
      </vxe-toolbar>
      <div>
        <vxe-grid highlight-hover-row
                  size="mini"
                  border
                  row-key
                  show-overflow
                  stripe
                  round
                  auto-resize
                  ref="xTable"
                  :export-config="{}"
                  :tooltip-config="{ theme: 'light' }"
                  empty-text="暂无数据"
                  :data="tableData"
                  :columns="tableColumnList"
                  v-loading="loading">
          <vxe-table-column v-for="(column, index) in tableColumnList"
                            :key="index"
                            v-bind="column">
            <template v-slot="{row}"
                      v-if="['sbmtITLR','succITLR', 'failITLR','nonITLR','sbmtCUSS','succCUSS','failCUSS','nonCUSS','sbmtTtl','succTtl','failTtl','nonTtl'].includes(column.field)">
              {{ formatNumber(row[column.field]) }}
            </template>
          </vxe-table-column>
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
    </el-row>
  </div>
</template>

<script>
import { getchnl, getcustlst, getErdSum, getErrorCoeList } from "@/api/stsfailquery";
import { getchnlinfo } from "@/api/stschnldailyquery";
import { paramsToFormData } from "@/utils/tools";
import { paging } from "@/utils";

export default {
  name: "stsresendquery",
  components: {},
  computed: {
    RspMsgFormat () {
      return (row) => {
        /* 先取到通道模板类型 */
        let inttp = 'System';
        for (let i = 0; i < this.showModel.channelListOptions.length; i++) {
          if (row.ChnlNo == this.showModel.channelListOptions[i].value) {
            inttp = this.showModel.channelListOptions[i].inttp
            break
          }
        }
        /* 再根据返回码和通道协议，查找具体错误信息 */
        let key = row.RspCode + '-' + inttp;
        for (let i = 0; i < this.showModel.errorCodeList.length; i++) {
          if (key == this.showModel.errorCodeList[i].value) {
            return this.showModel.errorCodeList[i].label
          }
        }
        return '';
      }
    }
  },
  data () {
    let that = this
    return {
      searchform: {
        bgtime: new Date().setDate(new Date().getDate() - 10),
        edtime: new Date(),
      },
      showModel: {
        customerListOptions: [],
        channelListOptions: [],
        pickerOptions: {
          // 日期选择范围控制
          disabledDate (time) {
            return time.getTime() > Date.now();
          },
        },
        chnlInfo: {},   // 显示通道信息
        chnlInfoIsShow: false,
        errorCodeList: [],
        daterange: [new Date().setDate(new Date().getDate() - 10), new Date()]
      },
      defaultDaterange: [new Date().setDate(new Date().getDate() - 10), new Date()],
      tableData: [],
      tableColumnList: [
        {
          field: '##',
          title: '序号',
          colspan: 1,
          rowspan: 2,
          width: 50,
          formatter: function (data) {
            return '汇总';
          }
        },
        {
          title: "CSIP",
          align: "center",
          children: [
            {
              field: 'sbmtITLR',
              align: "center",
              title: '柜面提交总量',
              width: 100,
            },
            {
              field: 'succITLR',
              align: "center",
              title: '成功总量',
            }, {
              field: 'failITLR',
              align: "center",
              title: '失败总量',
            }, {
              field: 'nonITLR',
              align: "center",
              title: '未知总量',
            }, {
              field: 'succPerITLR',
              align: "center",
              title: '成功率',
              formatter: function (data) {
                return (data.row.succPerITLR * 100).toFixed(2) + '%';
              }
            }, {
              field: 'perITLR',
              align: "center",
              title: '占比',
              formatter: function (data) {
                return (data.row.perITLR * 100).toFixed(2) + '%';
              }
            }
          ]
        },
        {
          title: '客服系统',
          align: "center",
          children: [
            {
              field: 'sbmtCUSS',
              align: "center",
              title: '客服提交总量',
              width: 100,
            }, {
              field: 'succCUSS',
              align: "center",
              title: '成功总量',
            }, {
              field: 'failCUSS',
              align: "center",
              title: '失败总量',
            }, {
              field: 'nonCUSS',
              align: "center",
              title: '未知总量',
            }, {
              field: 'succPerCUSS',
              align: "center",
              title: '成功率',
              formatter: function (data) {
                return (data.row.succPerCUSS * 100).toFixed(2) + '%';
              }
            }, {
              field: 'perCUSS',
              align: "center",
              title: '占比',
              formatter: function (data) {
                return (data.row.perCUSS * 100).toFixed(2) + '%';
              }
            }
          ]
        },
        {
          title: '汇总',
          align: "center",
          children: [
            {
              field: 'sbmtTtl',
              align: "center",
              title: '提交总量',
            }, {
              field: 'succTtl',
              align: "center",
              title: '成功总量',
            }, {
              field: 'failTtl',
              align: "center",
              title: '失败总量',
            }, {
              field: 'nonTtl',
              align: "center",
              title: '未知总量',
            }, {
              field: 'succPerTtl',
              align: "center",
              title: '成功率',
              formatter: function (data) {
                return (data.row.succPerTtl * 100).toFixed(2) + '%';
              }
            }, {
              field: 'perTtl',
              align: "center",
              title: '占比',
              formatter: function (data) {
                return (data.row.perTtl * 100).toFixed(2) + '%';
              }
            }
          ]
        }
      ],
      loading: false,
      //总条目数
      tablePage: {
        currentPage: 1,
        pageSize: 10,
      },
      totalResult: 0,
    }
  },
  mounted () {
    this.getChnlLst()
    this.getCustLst()
    this.getErrorCoeList()
    this.getData()
  },
  methods: {
    getDataFirstPage () {
      this.tablePage.currentPage = 1;
      this.getData()
    },
    // 切换页数事件
    async handlePageChange ({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      await this.getData();
    },
    // 前往通道
    toChnl (item) {
      this.$router.push({ name: "通道管理", params: { chnlno: item } })
    },
    /* 显示通道信息 add by zzw 20190126 */
    async showChnlInfo (data) {
      this.showModel.chnlInfoIsShow = false
      const res = await getchnlinfo(paramsToFormData({ chnlno: data }))
      if (res.rspcode == "00000") {
        let logconf = JSON.parse(res.logconf);
        this.showModel.chnlInfo = {};
        this.showModel.chnlInfo.chnlname = res.chnlname;
        this.showModel.chnlInfo.iserviceno = res.iserviceno;
        this.showModel.chnlInfo.lnknum = res.lnknum;
        this.showModel.chnlInfo.IUrl = logconf.IUrl;
        this.showModel.chnlInfo.inttp = res.inttp;
        this.showModel.chnlInfo.speed = res.speed;
      }
      this.showModel.chnlInfoIsShow = true
    },
    async getData () {
      this.loading = true
      let params = {}
      params.TrxCode = 'qryStsResndIntf'
      // const date = new Date(this.searchform.bgtime);
      const date = new Date(this.showModel.daterange[0]);
      const formattedDate = date.toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' }).replace(/\//g, '');
      // const datetime = new Date(this.searchform.edtime);
      const datetime = new Date(this.showModel.daterange[1]);
      const year = datetime.getFullYear();
      const month = (datetime.getMonth() + 1).toString().padStart(2, '0');
      const day = datetime.getDate().toString().padStart(2, '0');
      const formattedDate2 = `${year}${month}${day}`;
      params.BgDate = formattedDate
      params.EdDate = formattedDate2
      const res = await getErdSum(params)
      // 汇总成一行
      var obj = {};

      // 1、汇总所有渠道、所有搜索的时间的所有提交的总量
      var ttlCnt = 0;
      for (var i = 0; i < res.TtlCnt; i++) {
        ttlCnt += (+res.Ds1[i].SuccCnt) + (+res.Ds1[i].FailCnt) + (+res.Ds1[i].NonCnt);
      }

      // 2、取出ITLR和CUSS的数据
      var ITLRobj = { InChnl: "ITLR", NonCnt: 0, SuccCnt: 0, FailCnt: 0 };
      var CUSSobj = { InChnl: "CUSS", NonCnt: 0, SuccCnt: 0, FailCnt: 0 };
      var isFindInChnl = false;
      for (var i = 0; i < res.TtlCnt; i++) {
        if (res.Ds1[i].InChnl == 'ITLR') {
          ITLRobj = res.Ds1[i];
          isFindInChnl = true;
        } else if (res.Ds1[i].InChnl == 'CUSS') {
          CUSSobj = res.Ds1[i];
          isFindInChnl = true;
        }
      }
      // 没有数据时，显示为“暂无数据” add by sys 20211123
      if (!isFindInChnl) {
        this.tableData = []
        this.loading = false;
        return {
          "rows": [],
          "total": 0
        };
      }

      // 3、统计ITLR的数据
      obj['succITLR'] = +ITLRobj.SuccCnt;
      obj['failITLR'] = +ITLRobj.FailCnt;
      obj['nonITLR'] = +ITLRobj.NonCnt;
      obj['sbmtITLR'] = obj['succITLR'] + obj['failITLR'] + obj['nonITLR'];
      if (obj['sbmtITLR'] == 0) {
        obj['succPerITLR'] = 0;
      } else {
        obj['succPerITLR'] = obj['succITLR'] / obj['sbmtITLR'];
      }
      if (ttlCnt == 0) {
        obj['perITLR'] = 0;
      } else {
        obj['perITLR'] = obj['sbmtITLR'] / ttlCnt;
      }

      // 4、统计CUSS的数据
      obj['succCUSS'] = +CUSSobj.SuccCnt;
      obj['failCUSS'] = +CUSSobj.FailCnt;
      obj['nonCUSS'] = +CUSSobj.NonCnt;
      obj['sbmtCUSS'] = obj['succCUSS'] + obj['failCUSS'] + obj['nonCUSS'];
      if (obj['sbmtCUSS'] == 0) {
        obj['succPerCUSS'] = 0;
      } else {
        obj['succPerCUSS'] = obj['succCUSS'] / obj['sbmtCUSS'];
      }
      if (ttlCnt == 0) {
        obj['perCUSS'] = 0;
      } else {
        obj['perCUSS'] = obj['sbmtCUSS'] / ttlCnt;
      }

      // 5、统计占比的数据
      obj['succTtl'] = obj['succITLR'] + obj['succCUSS'];
      obj['failTtl'] = obj['failITLR'] + obj['failCUSS'];
      obj['nonTtl'] = obj['nonITLR'] + obj['nonCUSS'];
      obj['sbmtTtl'] = obj['succTtl'] + obj['failTtl'] + obj['nonTtl'];
      if (obj['sbmtTtl'] == 0) {
        obj['succPerTtl'] = 0;
      } else {
        obj['succPerTtl'] = obj['succTtl'] / obj['sbmtTtl'];
      }
      if (ttlCnt == 0) {
        obj['perTtl'] = 0;
      } else {
        obj['perTtl'] = obj['sbmtTtl'] / ttlCnt;
      }
      this.tableData = [obj]
      this.loading = false;
    },
    async getChnlLst () {
      this.showModel.channelListOptions = []
      const chnl = await getchnl()
      for (let i = 0; i < chnl.data.length; i++) {
        this.showModel.channelListOptions.push({
          label: chnl.data[i].chnlno + '-' + chnl.data[i].chnlname, value: chnl.data[i].chnlno
        })
      }
    },
    async getCustLst () {
      this.showModel.customerListOptions = []
      const cust = await getcustlst()
      for (let i = 0; i < cust.data.length; i++) {
        this.showModel.customerListOptions.push({
          value: cust.data[i].custno,
          label: cust.data[i].custno + '-' + cust.data[i].custname
        });
      }
    },
    async getErrorCoeList () {
      this.showModel.errorCodeList = []
      const res = await getErrorCoeList(paramsToFormData({ intfin: '' }))
      if (res.rspcode == "00000") {
        for (let i = 0; i < res.data.length; i++) {
          this.showModel.errorCodeList.push({ value: res.data[i].errorcode + '-' + res.data[i].intfin, label: res.data[i].errormsg })
        }
      }
    },
    formatNumber (value) {
      const formatter = new Intl.NumberFormat('cn');
      return formatter.format(value);
    },
    // 重置方法
    cleardata () {
      this.showModel.daterange = this.defaultDaterange
      // this.searchform.bgtime = new Date().setDate(new Date().getDate() - 10)
      // this.searchform.edtime = new Date()
    }
  }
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
