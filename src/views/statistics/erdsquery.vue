<template>
  <div class="app-container">
    <el-row>
      <el-form :model="searchform" size="mini" id="searchform" label-width="80px" label-position="right">
        <el-row>
          <el-col :span="6">
            <el-form-item label="短信账号：" prop="custno">
              <el-select
                v-model="searchform.custno"
                clearable
                placeholder="请选择"
                filterable
              >
                <el-option
                  v-for="item in showModel.customerListOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="提交日期：" prop="daterange">
              <el-date-picker
                v-model="showModel.daterange"
                type="daterange"
                size="mini"
                :clearable="false"
                :editable="false"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                :picker-options="showModel.pickerOptions"
              ></el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="状态：" prop="status">
              <el-select v-model="searchform.status" clearable placeholder="请选择">
                <el-option
                  v-for="item in showModel.statusOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <vxe-toolbar :custom="{ immediate: true }" export ref="xToolbar" :refresh="{ query: getDataFirstPage }">
        <template v-slot:buttons>
          <el-button type="primary" icon="fa fa-search" size="mini" @click="getDataFirstPage"> 搜索</el-button>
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
          ref="xTable1"
          row-id="id"
          :column-config="{ resizable: true }"
          :export-config="{}"
          :tooltip-config="{ theme: 'light' }"
          empty-text="暂无数据"
          :data="tableData"
          v-loading="loading"
        >
          <vxe-table-column
            v-for="(column, index) in tableColumnList"
            :key="index"
            v-bind="column"
          >
            <template v-slot="{row}" v-if="column.field == 'CustNo'">
              {{custNoFormat(row.CustNo)}}
            </template>
            <template v-slot="{row}" v-else-if="column.field == 'RcvRptTime'">
              {{row.RcvRptTime.replace(/^(\d{4})(\d{2})(\d{2}):(\d{2})(\d{2})(\d{2})(\d{3})$/, "$2-$3 $4:$5:$6.$7")}}
            </template>
            <template v-slot="{row}" v-else-if="column.field == 'State'">
              <span v-if="row.State == '1'">重推成功</span>
              <span v-else-if="row.State == '2'">待重推</span>
              <span v-else-if="row.State == '9'">重推失败</span>
              <span v-else>{{row.State}}</span>
            </template>
          </vxe-table-column>
        </vxe-table>
      </div>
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
        background
        :current-page="tablePage.currentPage"
        :page-size="tablePage.pageSize"
        :total="totalResult"
        :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump']"
        @page-change="handlePageChange"
      ></vxe-pager>
    </el-row>
  </div>
</template>

<script>
  import {getErdsList} from "@/api/stsrjctquery";
  import {getcustlst} from "@/api/stsfailquery";

  export default {
    name: "erdsquery",
    computed: {
      custNoFormat() {
        return (data) => {
          for (let i = 0; i < this.showModel.customerListOptions.length; i++) {
            if (data == this.showModel.customerListOptions[i].value) {
              return this.showModel.customerListOptions[i].label
            }
          }
          return data
        }
      },
    },
    data() {
      return {
        searchform:{
          custno:'',
          status:''
        },
        showModel: {
          customerListOptions: [],
          statusOptions: [
            {value:'2',label:'待重推'},
            {value:'1',label:'重推成功'},
            {value:'9',label:'重推失败'}
          ],
          daterange: [+new Date(), +new Date()],
          pickerOptions: {
            // 日期选择范围控制
            disabledDate(time) {
              return time.getTime() > Date.now();
            },
          },
        },
        tableData: [],
        tableColumnList: [
          { field: "CustNo", title: "短信账号" },
          { field: "Phone", title: "手机号码" },
          { field: "MsgId", title: "短信标识" },
          { field: "Stat", title: "状态报告" },
          { field: "RcvRptTime", title: "状态收取时间" },
          { field: "State", title: "状态" },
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
    mounted() {
      if (this.$route.params.custno) {
        this.searchform.custno = this.$route.params.custno
        let time = new Date(this.$route.params.trxdate.replace(/^(\d{4})(\d{2})(\d{2})$/, "$1/$2/$3"))
        this.showModel.daterange = [time,time]
      }

      this.getCustLst()
      this.getData()
    },
    methods:{
      getDataFirstPage() {
        this.tablePage.currentPage = 1
        this.getData()
      },
      // 切换页数事件
      async handlePageChange({ currentPage, pageSize }) {
        this.tablePage.currentPage = currentPage;
        this.tablePage.pageSize = pageSize;
        await this.getData();
      },
      async getData(){
        this.loading = true
        const data = await getErdsList({
          TrxCode: 'qryErdsJnl',
          PageNo: this.tablePage.currentPage,
          PageSize: this.tablePage.pageSize,
          BgDate: new Date(this.showModel.daterange[0]).format('Ymd'),
          EdDate: new Date(this.showModel.daterange[1]).format('Ymd'),
          CustNo:this.searchform.custno,
          State:this.searchform.status,
        })
        if (!data.TtlCnt) {
          this.totalResult = 0
        } else {
          this.totalResult = Number(data.TtlCnt)
        }
        this.tableData = data.Ds1
        this.loading = false
      },
      async getCustLst() {
        this.showModel.customerListOptions = []
        const cust = await getcustlst()
        for (let i = 0; i < cust.data.length; i++) {
          this.showModel.customerListOptions.push({
            value: cust.data[i].custno,
            label: cust.data[i].custno + '-' + cust.data[i].custname
          });
        }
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
</style>
