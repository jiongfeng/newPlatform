<template>
  <div class="app-conitan">
    <el-dialog :title="formModel.type === 'add' ? '新增黑名单定义' :formModel.type === 'update'? '编辑黑名单定义':'浏览黑名单定义'"
               :visible="visible"
               @close="close"
               width="55%"
               :close-on-click-modal="false"
               top="10vh">
      <!-- 表单内容 -->
      <el-form :model="formModel"
               :rules="rules"
               ref="formModel"
               label-width="100px"
               class="showform"
               v-loading="showModel.loading">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="名单名称"
                          class="sendentpno"
                          prop="lstname">
              <el-input v-model="formModel.lstname"
                        :disabled="formModel.type == 'readOnly'"
                        size="small"
                        style="width:80%"
                        placeholder="请输入名单名称"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <!-- <el-form-item label="短信账号"
                          prop="custno">
              <el-select @change="custnoChange"
                         class="selector"
                         clearable
                         size="small"
                         filterable
                         placeholder="请选择"
                         remote
                         v-model="formModel.custno">
                <el-option :key="item.value"
                           :label="item.label"
                           :value="item.value"
                           v-for="item in  customerOptions">
                </el-option>
              </el-select>
            </el-form-item> -->

            <!-- 新增归属机构 add by zhy 20230710 -->
            <el-form-item label="归属机构"
                          class="sendentpno"
                          prop="branch">
              <!-- <el-select @change="custnoChange"
                         class="selector"
                         clearable
                         size="small"
                         filterable
                         placeholder="请选择"
                         remote
                         style="width:80%"
                         :disabled="formModel.type == 'readOnly'"
                         v-model="formModel.branch">
                <el-option :key="item.value"
                           :label="item.label"
                           :value="item.value"
                           v-for="item in  customerOptions">
                </el-option>
              </el-select> -->
              <treeselect :options="datalist"
                          :normalizer="normalizer"
                          style="font-size: 12px;width: 80%"
                          placeholder="请选择发送机构"
                          noChildrenText="没有数据了"
                          :disabled="formModel.type == 'readOnly'"
                          noOptionsText="没有数据"
                          noResultsText="没有搜索结果"
                          v-model="formModel.branch" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">

          <el-col :span="12">
            <el-form-item label="短信产品"
                          prop="prdtid">
              <el-select clearable
                         filterable
                         size="small"
                         placeholder="请选择"
                         style="width:80%"
                         :disabled="formModel.type == 'readOnly'"
                         v-model="formModel.prdtid">
                <el-option :key="item.value"
                           :label="item.label"
                           :value="item.value"
                           v-for="item in showModel.productListOptions">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="系统渠道"
                          prop="inchnl">
              <el-select clearable
                         filterable
                         size="small"
                         placeholder="请选择"
                         style="width:80%"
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
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="业务渠道"
                          prop="bcode">
              <!-- v-if="formModel.custno" -->
              <el-select v-model="formModel.bcode"
                         :disabled="formModel.type == 'readOnly'"
                         filterable
                         clearable
                         size="small"
                         placeholder="请选择"
                         style="width: 80%">
                <el-option v-for="item in inchnlLists"
                           :key="item.value"
                           :label="item.label"
                           :value="item.value">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <!-- <el-col :span="12">
            <el-form-item label="模板编号"
                          prop="tplnolst">
              <el-select @change="tplnoChange"
                         filterable
                         multiple
                         size="small"
                         placeholder="请选择"
                         style="width:80%"
                         :disabled="formModel.type == 'readOnly'"
                         v-model="formModel.tplnolst">
                <el-option :key="item.value"
                           :label="item.label"
                           :value="item.value"
                           v-for="item in tplnoOptions">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col> -->
          <el-col :span="12">
            <el-form-item label="退订通道"
                          prop="chnlno">
              <el-select clearable
                         filterable
                         size="small"
                         placeholder="请选择"
                         style="width:80%"
                         :disabled="formModel.type == 'readOnly'"
                         v-model="formModel.chnlno">
                <el-option :key="item.value"
                           :label="item.label"
                           :value="item.value"
                           v-for="item in showModel.chnlnoListOptions">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <!-- <el-col :span="12">
            <el-form-item label="模板编号"
                          prop="tplnolst">
              <el-select @change="tplnoChange"
                         filterable
                         multiple
                         size="small"
                         placeholder="请选择"
                         style="width:80%"
                         :disabled="formModel.type == 'readOnly'"
                         v-model="formModel.tplnolst">
                <el-option :key="item.value"
                           :label="item.label"
                           :value="item.value"
                           v-for="item in tplnoOptions">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col> -->
          <el-col :span="12">
            <el-form-item label="状态"
                          prop="state">
              <el-radio-group v-model="formModel.state"
                              :disabled="formModel.type == 'readOnly'">
                <el-radio label="0"
                          value="0">启用</el-radio>
                <el-radio label="1"
                          value="1">停用</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
        <!-- <el-row :gutter="20">

        </el-row> -->
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="备注"
                          prop="remark">
              <el-input type="textarea"
                        :autosize="{ minRows: 2, maxRows: 4 }"
                        v-model="formModel.remark"
                        size="small"
                        :disabled="formModel.type == 'readOnly'"
                        :maxlength="80"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row style="text-align: right;padding-bottom:10px">
          <!-- 底下的按钮 -->
          <el-button @click="resetForm('formModel')"
                     v-if="formModel.type == 'add'"
                     :disabled="showModel.loading">
            重置
          </el-button>
          <el-button type="primary"
                     @click="submitForm('formModel')"
                     v-if="formModel.type != 'readOnly'"
                     :disabled="showModel.loading">
            保存
          </el-button>
          <el-button type="primary"
                     @click="formModel.type = 'update'"
                     v-if="formModel.type == 'readOnly'"
                     :disabled="showModel.loading">编辑</el-button>
          <el-button @click="close">
            关闭
          </el-button>
        </el-row>
      </el-form>
    </el-dialog>
  </div>
</template>

  <script>
import { getPrdtTypeList, getBconttplList } from "@/api/smssending.js";
import {
  phlstinfoGetinfo,
  blacklistAddinfo,
  phlstinfoUpdateinfo,
} from "@/api/PhoneList/phlstinfo.js";
import { getproductinfo } from "@/api/product.js"
import { getinchList, getChnlNoLst } from "@/api/commonApi";
import { getlst } from "@/api/Busscode"
import { getEntpList } from "@/api/account";
import Treeselect from '@riophae/vue-treeselect'
import '@riophae/vue-treeselect/dist/vue-treeselect.css'
import { getEntpNo } from "@/api/commonApi"

export default {
  name: "phtrsinfoAddOrUpdate-dialog",
  components: { Treeselect },
  props: {
    // 弹框的id
    id: {
      type: String,
      default () {
        return "0";
      },
    },
    // 弹框是否显示
    visible: {
      type: Boolean,
      default () {
        return false;
      },
    },
    // 弹框模式
    type: {
      type: String,
      default () {
        return "";
      },
    },
  },
  watch: {
    // 弹框显示、关闭时的操作
    async visible (value, oldVal) {
      if (value) {
        // 模态框显示
        this.$nextTick(() => {
          this.$refs.formModel.resetFields();
        })
        await this.getTplNoList()
        if (this.type != "add") {
          // 修改
          this.formModel.type = 'readOnly';
          await this.getphtrsinfo(this.id);
        } else {
          // 新增
          this.formModel.type = this.type;
        }
      }
    },
  },
  data () {
    var that = this;
    return {
      formModel: {
        lstcode: '',
        lstname: '',
        custno: '*',
        inchnl: '*',
        state: '0',
        remark: '',
        type: 'add', // 默认为add edit by sys 20201014
        prdtid: '*',
        branch: '*', //归属机构 add by zhy 20230712
        bcode: '*',   // 业务渠道 update by csm 20240106
        //tplnolst: [],
        chnlno: '*',
      },
      // type:"",
      rules: {
        lstcode: [
          { required: true, message: "请输入名单编号", trigger: "blur" },
          { min: 0, max: 8, message: "请输入1~8个字符" },
          {
            pattern: /^(?![a-zA-Z]+$)(?!\d*$)[A-Za-z0-9]+$/,
            message: "必须由字母和数字组成",
          },
          {
            validator: function (rule, value, callback) {
              if (value.substr(0, 1) == "T" || value.substr(0, 1) == "O") {
                callback(
                  new Error("请输入非" + value.substr(0, 1) + "开头的名单编号")
                );
              } else {
                callback();
              }
            },
            trigger: "blur",
          },
        ],
        lstname: [
          {
            required: true,
            max: 60,
            message: "请输入名单名称",
            trigger: "blur",
          },
          { min: 0, max: 60, message: "请输入1~60个字符" },
        ],
        remark: [
          { min: 0, max: 60, message: "请输入1~60个字符" },
        ],
        prdtid: [{ required: true, message: "请选择短信产品", trigger: "change" }],
        inchnl: [{ required: true, message: "请选择系统渠道", trigger: "change" }],
        custno: [{ required: true, message: "请选择归属账号", trigger: "change" }],
        bcode: [{ required: true, message: "请选择业务渠道", trigger: "change" }],
        branch: [{ required: true, message: "请选择归属账号", trigger: "change" }],
        tplnolst: [{ required: true, message: "请选择模板编号", trigger: "change" }],
      },
      showModel: {
        loading: false, // 弹框是否加载中
        productListOptions: [],
        inChnlListOptions: [],
        chnlnoListOptions:[{value: "*", label: "*-所有通道"}]
      },
      customerOptions: [],
      inchnlLists: [],
      tplnoOptions: [], //短信模板
      datalist: [{
        id: '0',
        label: '所有机构',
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
    };
  },

  async mounted () {
    await this.getEntpNo()
    await this.getCommonEntpNoLst()
    await this.getinchList()
    await this.inchnlList()
    await this.getPrdtList()
    await this.GetChnlNoLst();
  },

  methods: {
    // 获取归属账号列表
    // async getCustomerList () {
    //   this.customerOptions = [{ value: "*", label: "*-全局" }];
    //   const res = await getCustomerList();
    //   let dataList = [];
    //   if (res.rspcode == "00000") {
    //     for (let i = 0; i < res.data.length; i++) {
    //       dataList.push(res.data[i]);
    //     }
    //   }
    //   for (let i = 0; i < dataList.length; i++) {
    //     this.customerOptions.push({
    //       value: dataList[i].custno,
    //       label: dataList[i].custno + "-" + dataList[i].custname,
    //     });
    //   }
    // },
    // 获取机构列表 add by zhy 20230712
    async getCommonEntpNoLst () {
      await getEntpList().then(res => {
        this.customerOptions = res.data;
        if (this.type == 'add') {
          const matchingItems = []
          for (let index = 0; index < res.data.length; index++) {
            const item = res.data[index]
            if (item.status == '0') {
              if (this.datalist[1].entpid == item.pentpno || !item.pentpno && this.datalist[1].entpid !== item.entpid) {
                item.children = []
                item.id = item.entpid
                item.label = item.entpid + '-' + item.entpname
                this.datalist[1].children.push(item)
              } else {
                matchingItems.push(item)
              }
            }
          }
          for (let index = 0; index < matchingItems.length; index++) {
            const item = matchingItems[index]
            for (let ex = 0; ex < this.datalist[1].children.length; ex++) {
              const el = this.datalist[1].children[ex]
              if (el.entpid == item.pentpno && el.status == '0') {
                item.children = []
                item.id = item.entpid
                item.label = item.entpid + '-' + item.entpname
                el.children.push(item)
              }
            }
          }
        } else {
          const matchingItems = []
          for (let index = 0; index < res.data.length; index++) {
            const item = res.data[index]
            let status = ''
            if (item.status == '0') {
              status = ''
            } else {
              status = '(已停用)'
            }
            if (this.datalist[1].entpid == item.pentpno || !item.pentpno && this.datalist[1].entpid !== item.entpid) {
              item.children = []
              item.id = item.entpid
              item.label = status + item.entpid + '-' + item.entpname
              this.datalist[1].children.push(item)
            } else {
              matchingItems.push(item)
            }
          }
          for (let index = 0; index < matchingItems.length; index++) {
            const item = matchingItems[index]
            let status = ''
            if (item.status == '0') {
              status = ''
            } else {
              status = '(已停用)'
            }
            for (let ex = 0; ex < this.datalist[1].children.length; ex++) {
              const el = this.datalist[1].children[ex]
              if (el.entpid == item.pentpno) {
                item.children = []
                item.id = item.entpid
                item.label = status + item.entpid + '-' + item.entpname
                el.children.push(item)
              }
            }
          }
        }
      })
    },
    //获取子组件列表
    async getEntpNo () {
      await getEntpNo().then(res => {
        /* this.datalist[0].label = res.data[0].entpid + '-' + res.data[0].entpname
        this.datalist[0].entpid = res.data[0].entpid
        this.datalist[0].children = [] */
        // update csm 20240116
        let data = res.data
        let list = []
        data.unshift({ entpid: '*', entpname: '所有机构', entptype: '0', pentpid: '' })
        for (var i = 0; i < data.length; i++) {
          list.push(
            {
              label: data[i].entpid + '-' + data[i].entpname,
              children: [],
              entpid: data[i].entpid,
            }
          )
        }
        this.datalist = list
      })
    },
    // 获取手机名单定义详情
    async getphtrsinfo (id) {
      this.showModel.loading = true;
      const formData = new FormData();
      formData.append("lstcode", this.id);
      const res = await phlstinfoGetinfo(formData)
        .then(async (res) => {
          if (res.rspcode == "00000") {
            /* 给Vue的Data赋值 */
            for (let p in this.formModel) {
              if (res[p]) {
                this.formModel[p] = res[p];
              }
            }
            if (res.tplnolst.includes('*')) {
              this.formModel.tplnolst = ['*']
            } else {
              this.formModel.tplnolst = [];
              // 使用 trim() 方法去除头部和尾部空格，并拆分成数组
              const newarr = res.tplnolst.trim().split(',');
              // 使用 filter() 方法过滤空字符串元素
              const filteredArr = newarr.filter(item => item !== '');
              this.formModel.tplnolst.push(...filteredArr);
            }
          }
          this.showModel.loading = false;
        })
        .catch((err) => {
          this.showModel.loading = false;
        });
    },

    // 提交表单
    async submitForm (formName) {
      let that = this;
      this.showModel.loading = true;
      const valid = await new Promise((resolve, reject) =>
        this.$refs[formName].validate((valid) => resolve(valid))
      );
      if (valid) {
        // 如果归属账号未选择则提醒
        // if (this.formModel.custno == "") {
        //   this.$message.error("该用户没有选择归属账号");
        //   return false;
        // }
        if (this.type === "add") {
          await this.addBlacklist();
        } else {
          await this.updateBlacklist();
        }
      } else {
        this.$message.error("验证错误！");
      }
      this.showModel.loading = false;
    },

    // 新增信息
    async addBlacklist () {
      this.formModel.type = "add";
      const formData = new FormData();
      for (const i in this.formModel) {
        if (i == 'tplnolst') {
          formData.append('tplnolst', this.formModel.tplnolst.join(','));
        } else {
          formData.append(i, this.formModel[i]);
        }
      }
      const res = await blacklistAddinfo(formData).then(async (res) => {
        if (res.rspcode === "00000") {
          this.$message.success("添加成功");
          this.close();
          this.$emit("get-data");
        }
      });
    },

    // 更新信息
    async updateBlacklist () {
      var that = this;
      that.formModel.type = "update";
      const formData = new FormData();
      for (const i in that.formModel) {
        formData.append(i, that.formModel[i]);
      }
      const res = await phlstinfoUpdateinfo(formData);
      if (res.rspcode === "00000") {
        this.$message.success("更新成功");
        this.close();
        this.$emit("get-data");
      }
    },

    // 重置数据
    resets () {
      this.formModel.lstcode = "";
      this.formModel.lstname = "";
      this.formModel.state = "0";
      this.formModel.remark = "";
      this.formModel.inchnl = ""
      this.formModel.prdtid = ""
    },
    // 重置表单
    resetForm (formName) {
      this.$refs[formName].resetFields();
    },
    // 关闭弹窗事件
    close () {
      this.$emit("update:visible", false);
    },
    // add by zhy 20230710
    custnoChange (data) {
      let datas = '*'
      this.prdtTypeOptions = [];
      // if (this.formModel.custno == '*') {
      //   /* 获取产品列表 */
      //   this.getPrdtList();
      //   return false;
      // }
      if (datas == '*') {
        this.getPrdtList();
        return false;
      }
      /*判断data的值是否为空，如果不为空获取短信产品单选控件 node by zhl*/
      if (data !== '' && data !== '*') {
        this.getPrdtTypeList();
        return false;
      }
    },
    /* 获取产品 */
    getPrdtList () {
      this.showModel.productListOptions = [];
      getproductinfo().then(res => {
        var data = res.data;
        for (var i = 0; i < data.length; i++) {
          if (data[i].state === "0") {
            var option = { value: data[i].prdtid, label: data[i].prdtid + '-' + data[i].prdtname };
            this.showModel.productListOptions.push(option);
          }
        }
        var list = {};
        list.value = '*';
        list.label = '*-所有产品';
        this.showModel.productListOptions.unshift(list);
      })
    },
    //获取通道列表
    async GetChnlNoLst () {
      const res = await getChnlNoLst();
      for (let i = 0; i < res.data.length; i++) {
        this.showModel.chnlnoListOptions.push({
          value: res.data[i].chnlno,
          label: res.data[i].chnlno + "-" + res.data[i].chnlname,
          servno: res.data[i].servno
        });
      }
    },
    /* 短信产品单选控件（获取短信产品列表） */
    getPrdtTypeList () {
      this.showModel.productListOptions = [];
      let params = {}
      params.custno = this.formModel.custno
      getPrdtTypeList(params).then(res => {
        if (res.rspcode == "00000") {
          var data = res.data;
          for (var i = 0; i < data.length; i++) {
            if (data[i].state === "0") {
              this.showModel.productListOptions.push({
                value: data[i].prdtid,
                label: data[i].prdtname + '(可用条数：' + data[i].validcnt + ')'
              });
            } else {
              this.showModel.productListOptions.push({
                value: data[i].prdtid,
                label: data[i].prdtname + "(已停用)" + '(可用条数：' + data[i].validcnt + ')'
              });
            }
          }
          let list = {};
          list.value = '*';
          list.label = '*-所有产品';
          this.showModel.productListOptions.unshift(list);
          /*短信产品数据显示  如果data的长度等于1 赋值，否则清空短信产品 note by zhl*/
          // vm.formModel.prdtid = data[0].prdtid;
        }
        //  else {
        //   this.$message.error(res.rspmsg);
        // }
      })
    },
    //获取系统渠道 add by zhy 20230707
    getinchList () {
      getinchList().then(res => {
        let status = ''
        this.showModel.inChnlListOptions = [{ value: '*', label: '*-所有系统渠道' }]
        res.data.forEach((item, index) => {
          if (item.state == 1) {
            status = '(已停用)'
          } else {
            status = ''
          }
          item.value = item.inchnl
          item.label = `${item.inchnl}${status} - ${item.inchnlnm}`
          this.showModel.inChnlListOptions.push(item)
        })
        // this.showModel.inChnlListOptions = res.data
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
        this.inchnlLists.unshift({ label: '*-所有业务渠道', value: '*' })
      })
    },
    /* 获取用户的短信模板 add by zzw 20230726*/
    getTplNoList () {
      getBconttplList().then(rsp => {
        if (rsp.rspcode === "00000") {
          var data = rsp.data;
          this.tplnoOptions = [{ value: "*", label: "*-所有模板" }];
          for (var i = 0; i < data.length; i++) {
            if (data[i].ftpl != 2) {
              if (data[i].state === "0") {
                this.tplnoOptions.push({
                  value: data[i].tplno,
                  label: data[i].tplno + "-" + data[i].tplnm
                })
              } else {
                this.tplnoOptions.push({
                  value: data[i].tplno,
                  label: data[i].tplno + "-" + data[i].tplnm + "(已停用)"
                })
              }
            }
          }
        }
      })
    },
    /* 短信模板变化 */
    tplnoChange (data) {
      var index = data.indexOf("*");         //找出“*”所在的索引
      if (index > -1 && data.length > 1) {         //若有“*”，则删除数组中的其他元素
        this.formModel.tplnolst = ["*"];
      }

      /* 模板列表数量不能超过 30个 node by zhl on 2018.8.21 */
      var list = data.join(',');//定义一个变量，存放data数据，用逗号分隔 note by zhl
      //如果模板编号长度大于239 就报错 note by zhl
      if (list.length > 239) {
        this.formModel.tplnolst = this.formModel.tplnolst.slice(0, 30); //选取30个模板编号
        this.$message.error("模板编号列表数量，最多可为30个！");
      }
    },
  },
};
</script>

  <style scoped>
>>> .el-dialog__body {
  padding-top: 0;
}

/* showform展示用的 */
/* 标签去除间距 */
>>> .showform .el-form-item .error-tip {
  position: absolute;
  right: 6px;
  top: 0;
  transition: 0.2s;
}

>>> .showform
  .el-form-item.is-error
  .el-form-item__content
  .el-select
  + .error-tip.sele {
  right: 29px;
}

>>> .showform .el-form-item.is-error .error-tip {
  color: #f74439;
}

>>> .showform
  .el-form-item.is-error
  .el-form-item__content
  .el-select
  + .error-tip {
  right: 26px;
}

@media screen and (min-width: 1201px) {
  >>> .tabStyle {
    max-height: 100vh;
    overflow-y: auto;
  }
}

@media screen and (max-width: 1600px) {
  >>> .tabStyle {
    max-height: 100vh;
    overflow-y: auto;
  }
}

@media screen and (max-width: 1300px) {
  >>> .tabStyle {
    max-height: 100vh;
    overflow-y: auto;
  }
}
</style>
<style>
.app-conitan .el-form-item {
  margin-bottom: 10px;
}
.showform .el-form-item__error {
  padding-top: unset;
}
.sendentpno .vue-treeselect__control {
  height: 28px;
  line-height: 28px;
  margin-top: 4px;
}
.sendentpno .vue-treeselect__placeholder,
.vue-treeselect__single-value {
  line-height: 32px;
}
.sendentpno .vue-treeselect--disabled .vue-treeselect__control {
  background-color: #f5f7fa;
  cursor: not-allowed;
}
.sendentpno .vue-treeselect--disabled .vue-treeselect__single-value {
  color: #c0c4cc;
}
</style>
