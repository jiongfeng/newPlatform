<template>
  <div class="app-container">
    <el-row>
      <el-form id="searchform"
               label-width="100px">
        <el-row>
          <el-col :span="8">
            <el-form-item label="手机号前缀:">
              <el-input v-model="searchform.prenum"
                        clearable
                        size="mini"
                        style="width:70%"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="省份:">
              <el-select v-model="searchform.province"
                         placeholder="请选择"
                         clearable
                         filterable
                         size="mini"
                         style="width:70%">
                <el-option v-for="item in showModel.provinceOptions"
                           :key="item.value"
                           :label="item.label"
                           :value="item.value">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="运营商:">
              <el-select v-model="searchform.teletp"
                         placeholder="请选择"
                         clearable
                         filterable
                         size="mini"
                         style="width:70%">
                <el-option v-for="item in showModel.teletpOptions"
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
                   :refresh="{ query: getDataFirstPage }"
                   :export="true">
        <template v-slot:buttons>
          <el-button type="primary"
                     icon="fa fa-search"
                     size="mini"
                     @click="getDataFirstPage"> 搜索
          </el-button>
          <!-- <el-button type="primary"
                     icon="el-icon-search"
                     @click="searchNoArea"
                     size="mini">无归属地</el-button> -->
          <el-button type="primary"
                     size="mini"
                     icon="fa fa-plus"
                     @click="increase">新增
          </el-button>
          <el-button type="primary"
                     size="mini"
                     icon="fa fa-edit"
                     @click="detail">修改
          </el-button>
          <el-button type="danger"
                     size="mini"
                     icon="fa fa-trash-o"
                     :disabled="delDisable"
                     :title="delTitle"
                     @click="delInfo">删除
          </el-button>
        </template>
      </vxe-toolbar>
      <!-- 表格本体 -->
      <vxe-table size="mini"
                 border
                 row-key
                 show-overflow
                 stripe
                 round
                 auto-resize
                 ref="xTable"
                 row-id=""
                 :export-config="{
                   filename: '表格导出',
                   modes: ['current'],
                   columnFilterMethod: (v) => v.column.property,
                   // data: tableData, // 不能加data参数，加了后第一次点击导出的数据是对的，但是搜索，页数切换等操作改变tableData后，二次导出数据没有改变还是跟第一次导出结果一致
                 }"
                 empty-text="暂无数据"
                 :data="tableData"
                 @cell-dblclick="upDate"
                 @checkbox-change="selectChangeEvent"
                 @checkbox-all="selectChangeEvent"
                 @sort-change="tableSortChange"
                 v-loading="loading">
        <vxe-table-column v-for="(column, index) in tableColumnList"
                          :key="index"
                          :formatter="column.field === 'state' ? statusFormatter : null"
                          v-bind="column">
          <template v-slot="{row}"
                    v-if="column.field == 'teletp'">
            {{teletpFomart(row.teletp)}}
          </template>
          <!-- <template v-slot="{row}"
                    v-if="column.field == 'state'">
            <span v-if="row.state == 0"
                  style="color:green;">启用</span>
            <span v-else-if="row.state == 1"
                  style="color:red;">停用</span>
            <span v-else-if="row.state == 2"
                  style="color:red;">异常</span>
            <span v-else-if="row.state == 3"></span>
          </template> -->
          <template v-slot="{row}"
                    v-else-if="column.field == 'state'">
            <span v-if="row.state == '0' || row.state == '1'">
              <el-tooltip effect="light"
                          :content="row.state == 0 ? '点击停用' : '点击启用'"
                          placement="right">
                <button @click.stop="() => {}"
                        style="background-color: transparent; border: transparent">
                  <el-switch v-model="row.state"
                             @change="batchStartOrStop(row)"
                             active-value="0"
                             inactive-value="1"
                             active-color="#13ce66"
                             inactive-color="#909399">
                  </el-switch>
                </button>
              </el-tooltip>
            </span>
            <span v-else-if="row.state == '2'"
                  style="color:#F56C6C;">异常</span>
            <span v-else></span>
          </template>
        </vxe-table-column>
      </vxe-table>
      <vxe-pager align="left"
                 size="mini"
                 :current-page="tablePage.currentPage"
                 :page-size="tablePage.pageSize"
                 :total="tablePage.totalResult"
                 :layouts="['Sizes', 'Total']"
                 @page-change="handlePageChange"
                 style="float: left">
      </vxe-pager>
      <vxe-pager align="right"
                 size="mini"
                 :current-page="tablePage.currentPage"
                 :page-size="tablePage.pageSize"
                 :total="tablePage.totalResult"
                 :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump']"
                 @page-change="handlePageChange">
      </vxe-pager>
    </el-row>
    <phone-dialog ref="phoneDialg"
                  :id="dialogId"
                  :visible.sync="dialogVisible"
                  @get-data="getDataFirstPage">
    </phone-dialog>
  </div>
</template>

<script>
  import {
    delPhoneArea,
    getPhoneAreaLst,
    getProvinceLst,
    changestate
  } from "@/api/basicSetting";
  import PhoneDialog from "@/views/basic/components/phoneDialog";
  import {deepClone, paging} from "@/utils";
  import {paramsToFormData} from "@/utils/tools";


  export default {
    name: "phonearea",
    components: {PhoneDialog},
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
          return "请选择号码归属地！";
        }
        return "删除选中的号码归属地";
      },
      teletpFomart() {
        return (data) => {
          switch (data) {
            case '1':
              return '移动'
            case '2':
              return '联通'
            case '3':
              return '电信'
            case '4':
              return '虚拟运营商'
            case '5':
              return '物联网'
            default:
              return ''
          }
        }
      }
    },

    data() {
      return {
        searchform: {
          prenum: '',
          province: '',
          teletp: '',
          noarea: '0',// 无归属查询标志 add by sys 20200521
          sortby: 'lasttime',
          order: 'desc'
        },
        showModel: {
          provinceOptions: [],
          teletpOptions: [
            {value: '1', label: '移动'},
            {value: '2', label: '联通'},
            {value: '3', label: '电信'}
          ],
        },

        tablePage: {
          currentPage: 1,
          pageSize: 10,
          totalResult: 0,
        },
        allTableData: [],
        tableData: [],
        selectData: [],
        tableColumnList: [
          {type: "checkbox", width: 35},
          {field: 'prenum', title: '手机号前缀'},
          {field: 'prelen', title: '前缀长度', sortable: true},
          {field: 'provincename', title: '归属地省份', sortable: false},
          {field: 'area', title: '区域', sortable: true},
          {field: 'teletp', title: '运营商类型', sortable: true},
          {
            field: 'state',
            title: '状态',
            type: "html",
            sortable: true,
          }, {
            field: 'remark',
            title: '备注',
            width: 300,
          },
          {field: 'lasttime', title: '最后更新时间', sortable: true},
        ],
        loading: false,

        dialogId: "",
        dialogVisible: false
      }
    },
    mounted() {
      this.getData()
      this.getProvince()
    },
    methods: {
      //当vxe-table组件导出时状态没翻译 add by zhy 20231107
      statusFormatter({cellValue}) {
        if (cellValue == 0) {
          return '启用';
        } else {
          return '停用';
        }
      },
      async getDataFirstPage() {
        this.tablePage.currentPage = 1;
        this.searchform.noarea = '0'
        await this.getData()
      },
      // 搜索无归属地
      searchNoArea() {
        this.searchform.noarea = '1'
        this.tablePage.currentPage = 1
        this.getData()
      },
      // 切换页数事件
      async handlePageChange({currentPage, pageSize}) {
        this.tablePage.currentPage = currentPage;
        this.tablePage.pageSize = pageSize;
        await this.getData();
      },
      // 表格单选事件
      selectChangeEvent({row}) {
        this.selectData = this.$refs.xTable.getCheckboxRecords();
      },
      // 新增
      increase() {
        this.dialogVisible = true;
        this.dialogId = "0";
      },
      // 修改
      upDate({row}) {
        this.dialogVisible = true;
        this.dialogId = row.prenum;
      },
      // 删除
      delInfo() {
        let data = this.selectData;
        if (data.length !== 1) {
          this.$message.error("请选择一行！");
          return;
        }

        let prenum = this.selectData[0].prenum;

        this.$confirm("确认要删除这一条记录吗？", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }).then(async () => {
          const res = await delPhoneArea(paramsToFormData({prenums: prenum, state: 2}))
          if (res.rspcode === "00000") {
            this.$message.success("删除成功!");
            await this.getData();
          }
        }).catch(() => {
          this.$message.info("已取消删除");
        });
      },
      // 表格排序更改
      tableSortChange({data, column, property, order}) {
        if (order === 'desc') {
          this.searchform.sortby = property
          this.searchform.order = 'desc'
        } else if (order === 'asc') {
          this.searchform.sortby = property
          this.searchform.order = 'asc'
        } else {
          this.searchform.sortby = ''
          this.searchform.order = ''
        }
        this.getData()
      },
      async getData() {
        this.loading = true;
        let params = {}
        params.pageno = this.tablePage.currentPage
        params.pagesize = this.tablePage.pageSize
        if (this.searchform.sortby || this.searchform.order) params.orderby = this.searchform.sortby + ' ' + this.searchform.order
        if (this.searchform.noarea) params.noarea = this.searchform.noarea
        if (this.searchform.province) params.province = this.searchform.province
        if (this.searchform.teletp) params.teletp = this.searchform.teletp
        if (this.searchform.prenum) params.prenum = this.searchform.prenum
        await getPhoneAreaLst(params)
          .then(async (res) => {
            if (res.rspcode === "00000") {
              this.tableData = res.data
              // this.allTableData = deepClone(res.data);
              // this.tableData = paging(
              //   this.tablePage.currentPage,
              //   this.tablePage.pageSize,
              //   this.allTableData
              // ).data; // 前端分页
              this.tablePage.totalResult = parseInt(res.totalnum);
              // this.searchEvent(); //筛选
              this.selectData = [];
              await this.$refs.xTable.clearCurrentRow();
            }
            this.loading = false;
          })
          .catch((err) => {
            this.loading = false;
          });
      },
      //省份
      async getProvince() {
        this.showModel.provinceOptions = []
        let data = new FormData()
        const province = await getProvinceLst(data)
        for (let i = 0; i < province.data.length; i++) {
          this.showModel.provinceOptions.push({
            label: province.data[i].name, value: province.data[i].code
          })
        }
      },
      //点击详情 add by zhy 20230712
      detail() {
        if (this.selectData.length == 1) {
          this.dialogVisible = true;
          this.dialogId = this.selectData[0].prenum;
        } else {
          this.$message.error('请选择一行')
        }
      },
      // 启用|停用
      async batchStartOrStop(row) {
        let ids = "";
        let state = "";
        ids = row.prenum;
        state = row.state;
        let params = {}
        params.prenums = ids
        params.state = state

        const res = await changestate(params)
        if (res.rspcode === "00000") {
          if (state == 0) {
            this.$message.success("启用成功！");
          } else {
            this.$message.success("停用成功！");
          }
        } else {
          row.state = row.state == 0 ? "1" : "0";
        }
      },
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
