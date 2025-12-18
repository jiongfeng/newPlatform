<template>
  <div class="app-container">
    <el-form :model="formModel" label-width="80px"> </el-form>
    <vxe-toolbar
      :custom="{ immediate: true }"
      ref="xToolbar"
      export
      :refresh="{ query: getDataFirstPage }"
    >
      <template v-slot:buttons>
        <el-button type="primary" size="mini" icon="fa fa-plus" @click="addLst">
          新增
        </el-button>
        <el-button type="primary" size="mini" icon="fa fa-edit" @click="detail">
          修改
        </el-button>
        <el-button
          type="primary"
          size="mini"
          icon="fa fa-eye"
          @click="batchStartOrStop(0)"
        >
          启用
        </el-button>
        <el-button
          type="primary"
          size="mini"
          icon="fa fa-eye-slash"
          @click="batchStartOrStop(1)"
        >
          停用
        </el-button>
        <el-button
          type="danger"
          size="mini"
          icon="fa fa-trash-o"
          :disabled="delDisable"
          @click="delLst"
        >
          删除
        </el-button>

        <el-input
          v-model="searchVal"
          size="mini"
          @input="searchEvent"
          style="
            display: inline-block;
            width: 200px;
            float: right;
            margin-right: 10px;
          "
        >
          <i slot="prefix" class="el-input__icon el-icon-search"></i>
        </el-input>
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
        ref="xTable"
        row-id="preferno"
        :column-config="{ resizable: true }"
        :export-config="{
          filename: '表格导出',
          modes: ['all'],
          columnFilterMethod: (v) => v.column.property,
          data: allTableData,
        }"
        :tooltip-config="{ theme: 'light' }"
        :sort-config="{
          trigger: 'cell',
          sortMethod: tableSort,
        }"
        empty-text="暂无数据"
        @cell-dblclick="cellDBLClickEvent"
        :data="tableData"
        v-loading="loading"
        @checkbox-change="selectChangeEvent"
        @checkbox-all="selectChangeEvent"
      >
        <vxe-table-column
          v-for="(column, index) in tableColumnList"
          :key="index"
          v-bind="column"
        >
          <template v-slot="{ row }" v-if="column.field == 'state'">
            <span v-if="row.state == '0'" style="color: #67c23a">启用</span>
            <span v-else-if="row.state == '1'" style="color: #f56c6c"
              >停用</span
            >
          </template>
          <template v-slot="{ row }" v-else-if="column.field == 'permit'">
            <span v-if="row.permit == '0'">黑名单-在列表中拦截</span>
            <span v-else-if="row.permit == '1'">白名单-仅在列表中允许</span>
            <span v-else-if="row.permit == '2'">红名单-在列表中放行</span>
            <span v-else></span>
          </template>
          <template v-slot="{ row }" v-else-if="column.field == 'enabledate'">
            {{ formatCharToDateTime(row.enabledate) }}
          </template>
          <template v-slot="{ row }" v-else-if="column.field == 'disabledate'">
            {{ formatCharToDateTime(row.disabledate) }}
          </template>
          <template v-slot="{ row }" v-else-if="column.field == 'inchnllist'">
            <span v-if="row.inchnllist == '*'">*-所有系统渠道</span>
            <span v-else>
              {{ changedan(row.inchnllist) }}
            </span>
          </template>
          <template v-slot="{ row }" v-else-if="column.field == 'bcodelist'">
            <span v-if="row.bcodelist == '*'">*-所有业务渠道</span>
            <span v-else>
              {{ changedan(row.bcodelist) }}
            </span>
          </template>
          <template v-slot="{ row }" v-else-if="column.field == 'bgtime'">
            {{ row.bgtime }} - {{ row.edtime }}
          </template>
          <template v-slot="{ row }" v-else-if="column.field == 'tplnolist'">
            <span v-if="row.tplnolist == '*'">*-所有模板</span>
            <span v-else>{{ changeDanger(row.tplnolist) }}</span>
          </template>
          <template v-slot="{ row }" v-else-if="column.field == 'branch'">
            <span
              v-if="row.branch == '*'"
              style="color: #1c84c6; cursor: pointer; text-align: center"
              >*-所有机构</span
            >
            <span
              style="color: #1c84c6; cursor: pointer; text-align: center"
              v-else
              :title="branchchange(row.branch)"
              >{{ row.branch }}</span
            >
          </template>
          <template v-slot="{ row }" v-else-if="column.field == 'chnlno'">
            <span v-if="row.chnlno == '*'">*-所有通道</span>
            <span v-else>{{ serverchange(row.chnlno) }}</span>
          </template>
        </vxe-table-column>
      </vxe-table>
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
    </div>

    <smsrvald-dialog
      ref="smsrvaldDialog"
      :id="dialogId"
      :visible.sync="dialogVisible"
      @get-data="getDataFirstPage"
      :type="this.type"
      :inchnlLists="inchnlLists"
      :customerOptions="customerOptions"
      :teletpOptions="teletpOptions"
      :tplnoOptions="tplnoOptions"
      :inttpOptions="inttpOptions"
      :defprdtOptions="defprdtOptions"
      :inChnlOptions="inChnlOptions"
      :chnlOptions="chnlOptions"
      :provinceOptions="provinceOptions"
    ></smsrvald-dialog>
  </div>
</template>

  <script>
import { getrvaList, getrvaupdstat } from "@/api/RValdTime";
import { deepClone, paging } from "@/utils/index.js";
import XEUtils from "xe-utils";
import smsrvaldDialog from "./components/smsrvaldDialog.vue";
import { getEntpNoLst } from "@/utils/commonRequests";
import { getInttpList } from "@/api/SMSchannel/channel";
import { getLst, getProvinceLst } from "@/api/basicSetting";
import { getlst } from "@/api/Busscode";
import { paramsToFormData } from "@/utils/tools";
import { busertplgetList } from "@/api/SMSchannel/rchnlRoute";
import { getChnlNoLst, getinchList, getPrdtIdLst } from "@/api/commonApi";

export default {
  name: "smsrvaldtime",
  components: { smsrvaldDialog },
  computed: {
    // 删除按钮是否不能使用
    delDisable() {
      let data = this.selectTableData;
      if (data.length == 0) {
        return true;
      }
      return false;
    },
    serverchange(data) {
      const map = new Map();
      this.chnlOptions.forEach((item) => {
        map.set(item.value, item.servno);
      });
      return (data) => {
        const servno = map.get(data);
        if (servno) {
          return `${data}-${servno}`;
        } else {
          return data;
        }
      };
    },
    // 归属机构格式转换 add by zhy 20230829
    branchchange(data) {
      const map = new Map();
      this.customerOptions.forEach((item) => {
        map.set(item.value, item.label);
      });
      return (data) => {
        return map.get(data) || data;
      };
    },
  },
  data() {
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
        { type: "checkbox", width: 35 },
        {
          field: "preferno",
          title: "优先序号",
          sortable: true,
          "min-width": 100,
        },
        {
          field: "validname",
          title: "名称",
          sortable: true,
          "min-width": 150,
        },
        // { field: "custno", title: "短信账号", sortable: true, "min-width": 90 },
        { field: "branch", title: "归属机构", sortable: true, "min-width": 90 },
        {
          field: "chnlno",
          title: "发送通道",
          sortable: true,
          "min-width": 100,
        },
        {
          field: "inchnllist",
          title: "系统渠道",
          "min-width": 130,
        },
        {
          field: "bcodelist",
          title: "业务渠道",
          "min-width": 130,
        },
        {
          // 新增模板编号 add by hxl 20191012
          field: "tplnolist",
          title: "模板编号",
          sortable: true,
          "min-width": 100,
        },
        {
          field: "bgtime",
          title: "禁发时段",
          sortable: true,
          "min-width": 150,
        },
        {
          field: "state",
          title: "状态",
          sortable: true,
          "min-width": 80,
          formatter: function (value, row, index) {
            if (value === "0") {
              return '<span class="green">启用</span>';
            } else if (value === "1") {
              return '<span class="red">停用</span>';
            } else if (value === "2") {
              return '<span class="blue">异常</span>';
            } else {
              return "";
            }
          },
        },
        {
          field: "lasttime",
          title: "最后更新时间",
          sortable: true,
          "min-width": 150,
        },
        {
          field: "remark",
          title: "备注",
          // 固定宽度，文本超长省略显示 add by czd 2020/5/6
          "min-width": 150,
        },
      ],

      formModel: {
        preferno: "",
        custno: "",
        custlvllist: "",
        lstcode: "",
        permit: "",
        state: "0",
        lasttime: "",
        enabledate: "",
        disabledate: "",
        remark: "",
        branch: "", //新增归属机构 add by zhy 20230713
      },

      loading: false,

      searchVal: "",

      type: "",
      dialogVisible: false,
      dialogId: "",
      inchnlLists: [],
      customerOptions: [],
      teletpOptions: [],
      tplnoOptions: [],
      inttpOptions: [],
      defprdtOptions: [],
      inChnlOptions: [],
      chnlOptions: [],
      provinceOptions: [],
    };
  },
  mounted() {
    this.getInttpList(); //获取接入方式
    this.getOrgList(); //获取机构列表
    this.getChnlList();
    this.getinchList();
    this.getprods();
    /* 获取运营商列表 */
    this.getLst();
    this.getProvince();
    this.getTplNoList(); // 获取模板列表
    this.inchnlList();
    this.getData();
  },
  methods: {
    // 搜索
    searchEvent(searchVal, currentPage = 1) {
      const filterName = XEUtils.toValueString(this.searchVal)
        .trim()
        .toLowerCase();
      if (filterName) {
        const searchProps = [
          "preferno",
          "branch",
          "custlvllist",
          "lstcode",
          "permit",
          "lasttime",
          "enabledate",
          "validname",
          "disabledate",
          "remark",
        ];
        let filterTableData = this.allTableData.filter((item) =>
          searchProps.some(
            (key) =>
              XEUtils.toValueString(item[key])
                .toLowerCase()
                .indexOf(filterName) > -1
          )
        );
        this.tablePage.currentPage = currentPage;
        this.totalResult = filterTableData.length;
        this.tableData = paging(
          this.tablePage.currentPage,
          this.tablePage.pageSize,
          filterTableData
        ).data;
      } else {
        this.tablePage.currentPage = currentPage;
        this.totalResult = this.allTableData.length;
        this.tableData = paging(
          this.tablePage.currentPage,
          this.tablePage.pageSize,
          this.allTableData
        ).data; // 前端分页
      }
      this.selectTableData = [];
    },
    // 新增
    addLst() {
      this.dialogId = "0";
      this.dialogVisible = true;
      this.type = "add";
    },

    /* 双击弹窗 */
    cellDBLClickEvent({ row }) {
      this.dialogId = row.preferno;
      this.dialogVisible = true;
      this.type = "update";
    },
    // 批量启用、停用
    async batchStartOrStop(data) {
      if (this.selectTableData.length !== 1) {
        this.$message.error("请选中一项表格内容");
        return;
      }
      let params = {};
      params.prefernos = this.selectTableData[0].preferno;
      params.state = data;
      await getrvaupdstat(params).then((res) => {
        if (res.rspcode == "00000") {
          if (data == "0") {
            this.$message.success("启用成功");
          } else {
            this.$message.success("停用成功");
          }
        }
        this.getData();
      });
    },
    // 批量删除
    delLst() {
      if (this.selectTableData.length <= 0) {
        this.$message.error("请选中一项表格内容");
        return;
      }
      let ids = "";
      for (let i = 0; i < this.selectTableData.length; i++) {
        ids += this.selectTableData[i].preferno + ",";
      }
      // 去除首尾的逗号
      ids = ids.replace(/^,*|,*$/g, "");
      this.$confirm(
        "确认要删除这" + this.selectTableData.length + "条记录吗？",
        "提示",
        {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }
      )
        .then(async () => {
          const res = await getrvaupdstat({ prefernos: ids, state: "2" });
          if (res.rspcode == "00000") {
            this.$message.success("删除成功");
            this.getData();
          }
          // else {
          //   this.$message.error(res.rspmsg);
          // }
        })
        .catch(() => {
          this.$message.info("已取消删除");
        });
    },
    /* 获取表格数据 */
    async getData() {
      this.loading = true;
      await getrvaList().then(async (res) => {
        if (res.rspcode === "00000") {
          this.allTableData = deepClone(res.data);
          this.allTableData.sort((a, b) => {
            return b.lasttime.localeCompare(a.lasttime);
          });
          this.tableData = paging(
            this.tablePage.currentPage,
            this.tablePage.pageSize,
            this.allTableData
          ).data; // 前端分页
          this.totalResult = parseInt(res.totalnum);

          this.searchEvent(); //筛选

          this.selectTableData = [];
        }
        this.loading = false;
      });
    },
    /* 表格选择事件 */
    selectChangeEvent() {
      this.selectTableData = this.$refs.xTable.getCheckboxRecords();
    },
    // 切换页数事件
    async handlePageChange({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      this.tableData = paging(
        this.tablePage.currentPage,
        this.tablePage.pageSize,
        this.allTableData
      ).data; //前端分页
      this.searchEvent(this.searchVal, currentPage); // 筛选

      this.selectTableData = [];
      this.$refs.xTable.clearCurrentRow();
    },
    // 回到第一页搜索
    async getDataFirstPage() {
      this.searchVal = "";
      this.tablePage.currentPage = 1;
      this.getData();
    },

    // 排序
    tableSort({ order, property }) {
      let tmpAllData = [];
      if (property == "preferno") {
        tmpAllData = deepClone(
          this.allTableData.slice().sort((a, b) => {
            if (order == "asc") {
              return a[property] - b[property];
            } else {
              return b[property] - a[property];
            }
          })
        );
      } else {
        tmpAllData = deepClone(
          this.allTableData.slice().sort((a, b) => {
            if (order == "asc") {
              return a[property].localeCompare(b[property]);
            } else {
              return b[property].localeCompare(a[property]);
            }
          })
        );
      }
      let changeData = [];
      this.searchVal
        ? (changeData = this.tableData)
        : (changeData = tmpAllData);
      const sortedData = paging(
        this.tablePage.currentPage,
        this.tablePage.pageSize,
        changeData
      ).data;
      return sortedData;
    },
    //点击修改 add by zhy 20230710
    detail() {
      if (this.selectTableData.length !== 1) {
        this.$message.error("请选中一项表格内容");
      } else {
        // this.dialogId = row.id;
        this.dialogId = this.selectTableData[0].preferno;
        this.type = "update";
        this.dialogVisible = true;
      }
    },
    /*Char8改为日期类型*/
    formatCharToDateTime(strDate) {
      if (strDate) {
        return strDate.replace(/^(\d{4})(\d{2})(\d{2})$/, "$1-$2-$3");
      }
      return strDate;
    },
    //转换渠道格式 add by zhy 20230711
    changedan(data) {
      data = data.replace(/^,*|,*$/g, "");
      return data;
    },
    //转换模板编号 add by zhy 20230720
    changeDanger(str) {
      str = str.replace(/^,|,$/g, "");
      return str;
    },
    // 获取省份列表
    async getProvince() {
      let data = new FormData();
      const province = await getProvinceLst(data);
      for (let i = 0; i < province.data.length; i++) {
        this.provinceOptions.push({
          value: province.data[i].code,
          label: province.data[i].name,
        });
      }
      this.provinceOptions.unshift({ value: "*", label: "*-所有省份" });
    },
    /* 获取通道列表 */
    async getChnlList() {
      let list = [{ value: "*", label: "*-所有通道", servno: "所有通道" }];
      const res = await getChnlNoLst();
      if (res.rspcode === "00000") {
        for (let i = 0; i < res.data.length; i++) {
          list.push({
            value: res.data[i].chnlno,
            label: res.data[i].chnlno + "-" + res.data[i].chnlname,
            servno: res.data[i].servno,
          });
        }
        this.chnlOptions = list;
      }
    },
    //获取系统渠道 add by zhy 20230707
    getinchList() {
      getinchList().then((res) => {
        let status = "";
        this.inChnlOptions = [{ value: "*", label: "*-所有系统渠道" }];
        res.data.forEach((item, index) => {
          if (item.state == 1) {
            status = "(已停用)";
          } else {
            status = "";
          }
          this.inChnlOptions.push({
            value: item.inchnl,
            label: `${item.inchnl}${status} - ${item.inchnlnm}`,
          });
        });
      });
    },
    /* 获取产品列表 */
    async getprods() {
      let that = this;
      const rsp = await getPrdtIdLst();
      let data = rsp.data;
      that.defprdtOptions = [
        {
          value: "*",
          label: "所有产品",
        },
      ];
      for (let i = 0; i < data.length; i++) {
        that.defprdtOptions.push({
          value: data[i].prdtid,
          label: data[i].prdtid + "-" + data[i].prdtname,
        });
      }
    },

    /* 获取接入方式 */
    getInttpList() {
      let params = {};
      params.allowaccs = 1;
      getInttpList(paramsToFormData(params)).then((rsp) => {
        if (rsp.rspcode === "00000") {
          var data = rsp.data;
          this.inttpOptions = [
            {
              value: "*",
              label: "*-所有方式",
              userprmtpl: "",
            },
          ];
          for (var i = 0; i < data.length; i++) {
            this.inttpOptions.push({
              value: data[i].intfcode,
              label: data[i].intfcode + "-" + data[i].intfname,
              userprmtpl: data[i].userprmtpl, //Json参数
            });
          }
        }
      });
    },
    /* 获取用户的短信模板 node by hxl on 2019/10/12 */
    getTplNoList() {
      let params = {};
      params.branch = "*";
      busertplgetList(paramsToFormData(params)).then((rsp) => {
        if (rsp.rspcode === "00000") {
          var data = rsp.data;
          this.tplnoOptions = [{ value: "*", label: "不限制" }];
          for (var i = 0; i < data.length; i++) {
            if (data[i].ftpl != 2) {
              if (data[i].state === "0") {
                this.tplnoOptions.push({
                  value: data[i].tpno,
                  label: data[i].tpno + "-" + data[i].tplnm,
                });
              } else {
                this.tplnoOptions.push({
                  value: data[i].tpno,
                  label: data[i].tpno + "-" + data[i].tplnm + "(已停用)",
                });
              }
            }
          }
        }
      });
    },
    //获取运营商列表 add by zhy 20230714
    async getLst() {
      var phonesetvalue = [];
      var phonesetlabel = [];
      this.teletpOptions = [];
      const res = await getLst();
      let data = res.data;
      for (var i = 0; i < data.length; i++) {
        if (data[i].telecom === "mobile") {
          phonesetvalue[i] = "1";
          phonesetlabel[i] = "移动";
        } else if (data[i].telecom === "unicom") {
          phonesetvalue[i] = "2";
          phonesetlabel[i] = "联通";
        } else if (data[i].telecom === "telecom") {
          phonesetvalue[i] = "3";
          phonesetlabel[i] = "电信";
        } else if (data[i].telecom === "vir") {
          phonesetvalue[i] = "4";
          phonesetlabel[i] = "虚拟运营商";
        } else if (data[i].telecom === "iot") {
          phonesetvalue[i] = "5";
          phonesetlabel[i] = "物联网";
        } else if (data[i].telecom === "all") {
          phonesetvalue[i] = "*";
          phonesetlabel[i] = "全网";
        }
        if (data[i].state === "0") {
          this.teletpOptions.push({
            value: phonesetvalue[i],
            label: phonesetlabel[i],
          });
        } else {
          this.teletpOptions.push({
            value: phonesetvalue[i],
            label: phonesetlabel[i] + "(已停用)",
          });
        }
      }
    },

    // 获取机构列表
    async getOrgList() {
      (this.customerOptions = [{ label: "*-所有机构", value: "*" }]),
        await getEntpNoLst().then((res) => {
          res.forEach((item, index) => {
            this.customerOptions.push(item);
          });
        });
    },
    //新增业务渠道 add by zhy 20230731
    inchnlList() {
      getlst().then((res) => {
        res.data.forEach((item, index) => {
          item.value = item.bcode;
          item.label = `${item.bcode} - ${item.bcodenm}`;
        });
        this.inchnlLists = res.data;
        this.inchnlLists.unshift({ value: "*", label: "*-所有业务渠道" });
      });
    },
  },
};
</script>

  <style scoped>
</style>
