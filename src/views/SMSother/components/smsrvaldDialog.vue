<template>
  <div class="app-container">
    <el-dialog :title="formModel.type == 'add' ? '新增夜间禁发管理' :  '编辑夜间禁发管理'"
               :visible="visible"
               @close="close"
               :close-on-click-modal="false"
               custom-class="rchnlroute-dialog">
      <el-form :model="formModel"
               :rules="rules"
               ref="formModel"
               label-width="120px"
               v-loading="showModel.loading"
               class="rchnlroute-formModel">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="优先序号："
                          prop="preferno">
              <el-input-number :max="999999"
                               :min="1"
                               v-if="formModel.type=='add'"
                               v-model="formModel.preferno"></el-input-number>
              <el-input-number :max="999999"
                               :min="1"
                               style="width:70%"
                               disabled
                               v-else
                               v-model="formModel.preferno"></el-input-number>
              <span class="red"
                    style="font-size: 10px;">&nbsp;&nbsp;</span>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="名称："
                          prop="validname">
              <el-input style="width: 100%"
                        placeholder="请输入名称"
                        size="small"
                        :disabled="formModel.type=='readOnly'"
                        v-model="formModel.validname"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <!-- <el-col :span="12">
            <el-form-item label="短信账号"
                          prop="custno">
              <el-select @change="custnoChange"
                         class="selector"
                         clearable
                         filterable
                         placeholder="请选择"
                         remote
                         v-model="formModel.custno">
                <el-option :key="item.value"
                           :label="item.label"
                           :value="item.value"
                           v-for="item in searchModel.customerOptions">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col> -->
          <el-col :span="12">
            <el-form-item label="归属机构："
                          class="sendentpno"
                          prop="branch">
              <!-- <el-select @change="custnoChange"
                         class="selector"
                         clearable
                         filterable
                         placeholder="请选择"
                         remote
                         size="small"
                         style="width: 100%;"
                         :disabled="formModel.type=='readOnly'"
                         v-model="formModel.branch">
                <el-option :key="item.value"
                           :label="item.label"
                           :value="item.value"
                           v-for="item in customerOptions">
                </el-option>
              </el-select> -->
              <treeselect :options="datalist"
                          :normalizer="normalizer"
                          style="font-size: 12px;width: 100%;"
                          placeholder="请选择发送机构"
                          noChildrenText="没有数据了"
                          :disabled="formModel.type == 'readOnly'"
                          noOptionsText="没有数据"
                          noResultsText="没有搜索结果"
                          v-model="formModel.branch" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="发送通道："
                          prop="chnlno">
              <el-select clearable
                         filterable
                         placeholder="请选择"
                         style="width: 100%"
                         size="small"
                         :disabled="formModel.type=='readOnly'"
                         v-model="formModel.chnlno">
                <el-option :key="item.value"
                           :label="item.value +'-' + item.servno"
                           :value="item.value"
                           v-for="item in chnlOptions">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <!-- 系统渠道代码列表  add by syb 20210625 -->
          <el-col :span="12">
            <el-form-item label="系统渠道："
                          prop="inchnllist">
              <el-select @change="inchnllistChange"
                         filterable
                         clearable
                         multiple
                         size="small"
                         style="width:100%"
                         :disabled="formModel.type=='readOnly'"
                         placeholder="请选择"
                         v-model="showModel.inchnllist">
                <el-option :key="item.value"
                           :label="item.label"
                           :value="item.value"
                           v-for="item in inChnlOptions">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="业务渠道："
                          prop="bcodelist">
              <el-select @change="bcodelistChange"
                         filterable
                         clearable
                         multiple
                         size="small"
                         style="width:100%"
                         :disabled="formModel.type=='readOnly'"
                         placeholder="请选择"
                         v-model="showModel.bcodelist">
                <el-option :key="item.value"
                           :label="item.label"
                           :value="item.value"
                           v-for="item in inchnlLists">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="产品类型列表："
                          prop="prdtlist">
              <el-select @change="prdtlistChange"
                         clearable
                         filterable
                         multiple
                         size="small"
                         placeholder="请选择"
                         style="width:100%"
                         :disabled="formModel.type=='readOnly'"
                         v-model="showModel.prdtlist">
                <el-option :key="item.value"
                           :label="item.label"
                           :value="item.value"
                           v-for="item in defprdtOptions">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <!-- <el-form-item label="接入方式" prop="intflist">
                            <el-radio-group v-model="formModel.intflist">
                                <el-radio label="0">启用</el-radio>
                                <el-radio label="1">停用</el-radio>
                            </el-radio-group>
                        </el-form-item> -->
            <el-form-item label="接入方式："
                          prop="intflist">
              <el-select @change="intflistChange"
                         clearable
                         filterable
                         multiple
                         size="small"
                         :disabled="formModel.type=='readOnly'"
                         placeholder="请选择"
                         style="width:100%"
                         v-model="showModel.intflist">
                <el-option :key="item.value"
                           :label="item.label"
                           :value="item.value"
                           v-for="item in inttpOptions">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="运营商："
                          prop="teletplist">
              <el-select @change="teletpChange"
                         clearable
                         filterable
                         multiple
                         size="small"
                         placeholder="请选择"
                         style="width:100%"
                         :disabled="formModel.type=='readOnly'"
                         v-model="showModel.teletplist">
                <el-option :key="item.value"
                           :label="item.label"
                           :value="item.value"
                           v-for="item in teletpOptions">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="号码省份："
                          prop="rovlist">
              <el-select @change="provinceChange"
                         filterable
                         multiple
                         size="small"
                         placeholder="请选择"
                         style="width:100%"
                         :disabled="formModel.type=='readOnly'"
                         v-model="showModel.provlist">
                <el-option :key="item.value"
                           :label="item.label"
                           :value="item.value"
                           v-for="item in provinceOptions">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="模板编号列表："
                          prop="tplnolist">
              <el-select @change="tplnoChange"
                         filterable
                         multiple
                         size="small"
                         placeholder="请选择"
                         style="width:100%"
                         :disabled="formModel.type=='readOnly'"
                         v-model="showModel.tplnolist">
                <el-option :key="item.value"
                           :label="item.label"
                           :value="item.value"
                           v-for="item in tplnoOptions">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="禁发时段："
                          prop="bgtime"
                          style="display: inline-block">
              <el-input class="vitime1"
                        placeholder=""
                        size="small"
                        :disabled="formModel.type=='readOnly'"
                        style="width: 70px"
                        v-model="formModel.bgtime"></el-input>
            </el-form-item>
            <i class="vitime2"
               style="display: none;"
               v-show=true>—</i>
            <el-form-item class="vldedtime"
                          prop="edtime"
                          style="width: 70px; display: inline-block;">
              <el-input class="vitime3"
                        placeholder=""
                        size="small"
                        :disabled="formModel.type=='readOnly'"
                        style="width: 70px"
                        v-model="formModel.edtime"></el-input>
            </el-form-item>
            <span class="vitimePro">{{linkList_title}}</span>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态："
                          prop="state">
              <el-radio-group v-model="formModel.state"
                              :disabled="formModel.type=='readOnly'">
                <el-radio label="0">启用</el-radio>
                <el-radio label="1">停用</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="备注："
                          prop="remark">
              <el-input type="textarea"
                        size="small"
                        :disabled="formModel.type=='readOnly'"
                        v-model="formModel.remark"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button v-if="formModel.type == 'add'"
                   @click="resetForm('formModel')">
          重置
        </el-button>
        <el-button type="primary"
                   @click="submitForm('formModel')"
                   v-if="formModel.type != 'readOnly'">
          保存
        </el-button>
        <el-button type="primary"
                   @click="formModel.type = 'update'"
                   v-if="formModel.type == 'readOnly'">
          编辑
        </el-button>
        <el-button @click="close">
          关闭
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>
<script>
import { rvaldtimegetdetail, rvaldtimesave } from "@/api/RValdTime"
import { getEntpList } from "@/api/account";
import Treeselect from '@riophae/vue-treeselect'
import '@riophae/vue-treeselect/dist/vue-treeselect.css'
import { getEntpNo } from "@/api/commonApi"

export default {
  name: "smsrvaldDialog",
  props: ['visible', 'id', 'inchnlLists', 'customerOptions', 'teletpOptions', 'tplnoOptions', 'inttpOptions', 'defprdtOptions', 'inChnlOptions', 'chnlOptions', 'provinceOptions', 'type'],
  watch: {
    async visible (value, oldValue) {
      if (value) {
        this.showModel.loading = true
        this.datalist = [
          {
            id: '0',
            label: '所有机构',
            children: []
          }
        ]
        await this.getEntpNo();
        await this.getOrgList();
        if (this.type == 'add') {
          this.$nextTick(() => {
            this.resetForm();
          });
          this.formModel.type = 'add'
          this.formModel.chnlno = '*'
          this.showModel.bcodelist = ['*']
          this.showModel.inchnllist = ['*']
          this.showModel.provinceOptions = ['*']
          this.showModel.intflist = ['*']
          this.showModel.teletplist = ['*']
          this.showModel.provlist = ['*']
          this.showModel.tplnolist = ['*']
          this.showModel.prdtlist = ['*']
        } else {
          this.getInfo(this.id)
          this.formModel.type = 'readOnly'
        }
        this.showModel.loading = false
      }
    }
  },
  components: { Treeselect },
  data () {
    let that = this
    return {
      linkList_title: '(时段范围请填写00:00~23:59)',//增加提示 add by gdc 20190813
      formModel: {
        preferno: '1000',
        validname: '',
        custno: '*',
        branch: null,
        bgtime: '00:00',
        edtime: '23:59',
        chnlno: '*',
        prdtlist: '',
        intflist: '',
        teletplist: '',
        provlist: '',
        state: '0',
        remark: '',
        type: '',
        timeflg: '0',  //增加一个标志位字段 add by gdc 20190813
        tplnolist: '', // 新增模板列表 add by hxl 20191012
        inchnllist: '*',//新增发送渠道 add by syb 20210625
        bcodelist: '*'
      },
      rules: {
        validname: [
          { required: true, message: '请输入名称', trigger: 'blur' },
          { min: 0, max: 42, message: '请输入1~42个字符', trigger: 'blur' },
        ],
        custno: [
          { required: true, message: '请选择短信账号', trigger: 'change' },
        ],
        branch: [
          { required: true, message: '请选择归属机构', trigger: 'change' },
        ],
        bcodelist: [
          { required: true, message: '请选择业务渠道', trigger: 'change' },
        ],
        chnlno: [
          { required: true, message: '请选择通道', trigger: 'change' },
        ],
        inchnllist: [
          { required: true, message: '请选择归属机构', trigger: 'change' },
        ],
        // 去除bgtime不能大于edtime限制 del by crf 2019/8/8
        bgtime: [
          { required: true, message: '请输入开始时间', trigger: 'blur' },
          { min: 5, max: 5, message: '开始时间格式错误', trigger: 'blur' },
          { pattern: /^((1|0?)[0-9]|2[0-3]):([0-5][0-9])$/, message: '开始时间格式错误', trigger: 'blur' },
          //增加结束时间是第二天的提示 add by gdc 20190816
          {
            validator: function (rule, value, callback) {
              if (value > that.formModel.edtime) {
                that.linkList_title = "结束时间为第二天";
                that.formModel.timeflg = '1';
                callback();
              } else {
                that.linkList_title = "(时段范围请填写00:00~23:59)";
                that.formModel.timeflg = '0';
                callback();
              }
            }, trigger: 'change'
          }
        ],
        // 去除bgtime不能大于edtime限制 del by crf 2019/8/8
        edtime: [
          { required: true, message: '请输入结束时间', trigger: 'blur' },
          { min: 5, max: 5, message: '结束时间格式错误', trigger: 'blur' },
          { pattern: /^((1|0?)[0-9]|2[0-3]):([0-5][0-9])$/, message: '结束时间格式错误', trigger: 'blur' },
          {
            validator: function (rule, value, callback) {
              if (value < that.formModel.bgtime) {
                that.linkList_title = "结束时间为第二天";
                that.formModel.timeflg = '1';
                callback();
              } else {
                that.linkList_title = "(时段范围请填写00:00~23:59)";
                that.formModel.timeflg = '0';
                callback();
              }
            }, trigger: 'change'
          }
        ],
        remark: [
          { min: 0, max: 60, message: '请输入1~60个字符', trigger: 'blur' }
        ]
      },
      showModel: {
        loading: false,
        provinceOptions: [],
        defprdtOptions: [],
        teletpOptions: [],
        chnlOptions: [],
        inchnllist: [],   //新增发送渠道 add by syb 20210625
        bcodelist: [],
        inChnlOptions: [],
        prdtlist: [],
        intflist: [],
        teletplist: [],
        provlist: [],
        inttpOptions: [],
        tplnolist: [], // 新增模板列表 add by hxl 20191012
        tplnoOptions: [],
      },
      tplflag: false, // 初始化标志位
      customerListOptions: [],
      searchModel: {    // add by zzw 20190917
        customerOptions: [{ label: '*-所有机构', value: '*' }],
        matchRes: [],                    //搜索出的结果集
        offset: 15,                       //起始值
        limit: 15,                       //每页个数
      },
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
    }
  },
  methods: {
    /* 关闭弹窗事件 */
    close () {
      this.resetForm()
      this.$emit("update:visible", false);
    },
    /* 提交表单 */
    submitForm (formName) {
      let that = this
      const splitIndex = this.formModel.bgtime.indexOf(':');
      const splitIndex2 = this.formModel.edtime.indexOf(':');
      if (splitIndex !== -1) {
        var hour1 = this.formModel.bgtime.slice(0, 2);
        var minute1 = this.formModel.bgtime.slice(3);
      }
      if (splitIndex2 !== -1) {
        var hour2 = this.formModel.edtime.slice(0, 2);
        var minute2 = this.formModel.edtime.slice(3);
      }
      if (hour1 > hour2) {
        this.$message.error('开始时间不能大于结束时间')
        return false;
      } else if (hour1 == hour2 && minute1 > minute2) {
        this.$message.error('开始时间不能大于结束时间')
        return false;
      } else {
        that.$refs[formName].validate(function (valid) {
          if (valid) {
            /* 保存前将多选控件的值从数组转化成字符串 */
            that.formModel.prdtlist = that.showModel.prdtlist.join(',');
            that.formModel.intflist = that.showModel.intflist.join(',');
            that.formModel.teletplist = that.showModel.teletplist.join(',');
            that.formModel.provlist = that.showModel.provlist.join(',');
            that.formModel.tplnolist = that.showModel.tplnolist.join(','); // 新增模板列表 add by hxl 20191012

            // 校验模板列表 add by hxl 20191012
            if (that.formModel.tplnolist.length > 239) {
              that.$message.error("请检查模板编号列表数量，最多可为30个！");
              return;
            }

            /* 如果是id=0 就调用新增页面，否则调用修改页面  node by zhl on 2018.8.21 */
            if (that.id === "0") {
              that.addInfo();
            } else {
              that.updateInfo();
            }
          } else {
            that.$message.error("验证错误");
            return false;
          }
        });
      }
    },
    /* 新增信息 */
    addInfo () {
      let params = {}
      params.preferno = this.formModel.preferno
      params.validname = this.formModel.validname
      params.branch = this.formModel.branch
      params.bgtime = this.formModel.bgtime
      params.edtime = this.formModel.edtime
      params.chnlno = this.formModel.chnlno
      params.prdtlist = this.formModel.prdtlist
      params.intflist = this.formModel.intflist
      params.teletplist = this.formModel.teletplist
      params.provlist = this.formModel.provlist
      params.state = this.formModel.state
      params.remark = this.formModel.remark
      params.timeflg = this.formModel.timeflg
      params.tplnolist = this.formModel.tplnolist
      params.inchnllist = this.formModel.inchnllist
      params.bcodelist = this.formModel.bcodelist
      params.type = this.formModel.type
      rvaldtimesave(params).then(res => {
        if (res.rspcode === "00000") {
          this.$message.success('保存成功');
          this.$emit("update:visible", false);
          this.$emit("get-data");
        }
        // else {
        //   /* 弹出框提示错误 */
        //   this.$message.error(res.rspmsg);
        // }
      })
    },
    /* 重置form */
    resetForm (formName) {
      this.$refs.formModel.resetFields();
      /*重置resetFields未控制到的参数 add by zzw 20190314*/
      this.formModel.type = 'add'
      this.showModel.bcodelist = ['*']
      this.showModel.inchnllist = ['*']
      this.showModel.provinceOptions = ['*']
      this.showModel.intflist = ['*']
      this.showModel.teletplist = ['*']
      this.showModel.provlist = ['*']
      this.showModel.tplnolist = ['*']
      this.showModel.prdtlist = ['*']
      this.formModel.remark = '';
      // 重置产品类型列表、接入方式和号码省份 add by sys 20201014
      this.formModel.preferno = '1000'
      this.formModel.validname = ''
      this.formModel.custno = '*'
      this.formModel.branch = null
      this.formModel.bgtime = '00:00'
      this.formModel.edtime = '23:59'
      this.formModel.chnlno = '*'
      this.formModel.prdtlist = ''
      this.formModel.intflist = ''
      this.formModel.teletplist = ''
      this.formModel.provlist = ''
      this.formModel.state = '0'
      this.formModel.remark = ''
      this.formModel.timeflg = '0'
      this.formModel.tplnolist = ''
      this.formModel.inchnllist = '*'
      this.formModel.bcodelist = '*'
    },
    /* 获取单条信息 */
    getInfo (uid) {
      this.showModel.loading = true
      let params = {}
      params.preferno = uid
      rvaldtimegetdetail(params).then(res => {
        if (res.rspcode === "00000") {
          /* 给Vue的Data赋值 */
          for (var p in this.formModel) {
            if (res[p]) {
              this.formModel[p] = res[p];
            }
          }
          if (res.bcodelist.length !== 0) {
            this.showModel.bcodelist = res.bcodelist.split(',').filter(item => item !== '');
          }
          if (res.intflist != '') {
            this.$set(this.showModel, 'intflist', res.intflist.trim().split(','));
          }
          if (res.prdtlist != '') {
            this.$set(this.showModel, 'prdtlist', res.prdtlist.trim().split(','));
          }
          if (res.provlist != '') {
            this.$set(this.showModel, 'provlist', res.provlist.trim().split(','));
          }
          if (res.teletplist != '') {
            this.$set(this.showModel, 'teletplist', res.teletplist.trim().split(','));
          }
          let str = res.inchnllist.replace(/^,|,$/g, "");
          this.$set(this.showModel, 'inchnllist', str.trim().split(','));
          // 获取模板列表 add by hxl 20191012
          if (res.tplnolist != '') {
            // this.showModel.tplnolist = res.tplnolist.commTrim().split(',');
            this.$set(this.showModel, 'tplnolist', res.tplnolist.trim().split(','));
          }
          // if (this.formModel.custno == "*") {
          //   this.tplflag = true;
          // }
          if (this.formModel.branch == "*") {
            this.tplflag = true;
          }
        }
        // else {
        //   /* 弹出框提示错误 */
        //   this.$message.error(res.rspmsg);
        // }
        this.showModel.loading = false
      })
    },
    /* 更新信息 */
    updateInfo () {
      let params = {}
      params.preferno = this.formModel.preferno
      params.validname = this.formModel.validname
      params.branch = this.formModel.branch
      params.bgtime = this.formModel.bgtime
      params.edtime = this.formModel.edtime
      params.chnlno = this.formModel.chnlno
      params.prdtlist = this.formModel.prdtlist
      params.intflist = this.formModel.intflist
      params.teletplist = this.formModel.teletplist
      params.provlist = this.formModel.provlist
      params.state = this.formModel.state
      params.remark = this.formModel.remark
      params.type = this.formModel.type
      params.timeflg = this.formModel.timeflg
      params.tplnolist = this.formModel.tplnolist
      params.inchnllist = this.formModel.inchnllist
      params.bcodelist = this.formModel.bcodelist
      rvaldtimesave(params).then(res => {
        if (res.rspcode === "00000") {
          this.$message.success('保存成功');
          this.$emit("update:visible", false);
          this.$emit("get-data");
        }
        // else {
        //   /* 弹出框提示错误 */
        //   this.$message.error(res.rspmsg);
        // }
      })
    },
    /* 获取短信账号列表 */
    getCustomerList () {
      var that = this;
      var list = localStorage.CustomerNoLst;
      if (list == null) {
        // commonData.getCommonCustomerList(that.customerListOptions);
      } else {
        that.customerListOptions = JSON.parse(list);
      }
      $data = {};
      $data.value = '*';
      $data.label = '*-所有账号';
      that.customerListOptions.unshift($data);
    },

    /* 系统渠道列表变化 add by syb on 20210625 */
    inchnllistChange (data) {
      var index = data.indexOf("*");         //找出“*”所在的索引
      if (index > -1 && data.length > 1) {         //若有“*”，则删除数组中的其他元素
        this.showModel.inchnllist = ["*"];
      }
      this.formModel.inchnllist = this.showModel.inchnllist.join(',');
    },
    /* 系统渠道列表变化 add by syb on 20210625 */
    bcodelistChange (data) {
      var index = data.indexOf("*");         //找出“*”所在的索引
      if (index > -1 && data.length > 1) {         //若有“*”，则删除数组中的其他元素
        this.showModel.bcodelist = ["*"];
      }
      this.formModel.bcodelist = this.showModel.bcodelist.join(',');
    },

    custnoChange (data) {
      var that = this;
      /* 获取模板编号列表 node by hxl 20191012 */
      if (this.id == "0") {
        this.tplflag = true;
      }
      this.tplflag = true;    // 首次调用该函数式不触发置空操作，且将标志为变更为true
    },
    /* 省份变化 */
    provinceChange (data) {
      var index = data.indexOf('*')         //找出“*”所在的索引
      if (index > -1 && data.length > 1) {         //若有“*”，则删除数组中的其他元素
        this.showModel.provlist = ["*"];
      }
    },
    /* 运营商变化 */
    teletpChange (data) {
      var index = data.indexOf('*');         //找出“*”所在的索引
      if (index > -1 && data.length > 1) {         //若有“*”，则删除数组中的其他元素
        this.showModel.teletplist = ["*"];
      }
    },
    /* 产品类型变化 add by hxl 20190813 */
    prdtlistChange (data) {
      var index = data.indexOf("*");        //找出“*”所在的索引
      if (index > -1 && data.length > 1) {         //若有“*”，则删除数组中的其他元素
        this.showModel.prdtlist = ["*"];
      }
    },
    /* 接入方式变化 add by hxl 20190813 */
    intflistChange (data) {
      var index = data.indexOf("*");         //找出“*”所在的索引
      if (index > -1 && data.length > 1) {         //若有“*”，则删除数组中的其他元素
        this.showModel.intflist = ["*"];
      }
    },

    /* 模板编号变化 add by hxl 20191012 */
    tplnoChange (data) {
      var index = data.indexOf('*')         //找出“*”所在的索引
      if (index > -1 && data.length > 1) {         //若有“*”，则删除数组中的其他元素
        this.showModel.tplnolist = ["*"];
      }
    },
    bgtimeblur () {
      const splitIndex = this.formModel.bgtime.indexOf(':');
      const splitIndex2 = this.formModel.edtime.indexOf(':');
      if (splitIndex !== -1) {
        var hour1 = this.formModel.bgtime.slice(0, 2);
        var minute1 = this.formModel.bgtime.slice(3);
      }
      if (splitIndex2 !== -1) {
        var hour2 = this.formModel.edtime.slice(0, 2);
        var minute2 = this.formModel.edtime.slice(3);
      }
      if (hour1 > hour2) {
        this.$message.error('开始时间不能大于结束时间')
        return false;
      } else if (hour1 == hour2 && minute1 > minute2) {
        this.$message.error('开始时间不能大于结束时间')
        return false;
      }
    },
    // 获取机构列表
    async getOrgList () {
      this.showModel.loading = true
      // this.showModel.entpNoOptions = await getEntpNoLst();
      await getEntpList().then(res => {
        this.customerListOptions = res.data;
        const matchingItems = []
        if (this.type == 'add') {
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
        this.showModel.loading = false
      })
    },
    //获取子组件列表
    async getEntpNo () {
      await getEntpNo().then(res => {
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
        console.log(this.datalist)
      })
    },
  }
}
</script>

<style scoped>
>>> .el-dialog__body {
  padding-top: 0;
  padding-bottom: 0;
}
</style>
<style>
@media screen and (min-width: 1201px) {
  .rchnlroute-dialog {
    top: -10%;
    width: 55%;
  }
  .rchnlroute-formModel {
    overflow: hidden;
    overflow-y: auto;
    padding-right: 10px;
  }
}
@media screen and (max-width: 1600px) {
  .rchnlroute-dialog {
    top: -10%;
    width: 65%;
  }
  .rchnlroute-formModel {
    height: 70vh;
    overflow: hidden;
    overflow-y: auto;
    padding-right: 10px;
  }
}
@media screen and (max-width: 1200px) {
  .rchnlroute-dialog {
    top: -10%;
    width: 80%;
  }
  .rchnlroute-formModel {
    height: 65vh;
    overflow: hidden;
    overflow-y: auto;
    padding-right: 10px;
  }
}
</style>
<style>
.app-container .el-form-item {
  margin-bottom: 10px;
}
.vldedtime .el-form-item__content {
  margin-left: 0 !important;
}

.time .el-form-item__error {
  margin-left: -30px;
}

.vldedtime .el-form-item__error {
  margin-top: 4px;
  margin-left: 22px;
}

.el-form-item__error {
  width: 150px !important;
}

.vitime3 .vitime1 {
  width: 70px;
  display: inline-block;
}

.vitime3 .vitime1 .el-input__inner {
  width: 70px !important;
}

.vitimePro {
  line-height: 36px;
  display: inline-block;
  color: orange;
}

@media only screen and (max-width: 450px) {
  .vitime1 {
    width: 70px;
  }

  .vitime2 {
    position: relative;
    left: 10px;
  }

  .vitime3 {
    width: 58px;
    left: 20px;
  }

  .vitimePro {
    line-height: 36px;
    display: inline-block;
    color: orange;
    margin-left: 95px;
  }
}
.rchnlroute-formModel .el-form-item__error {
  padding-top: unset;
}

.sendentpno .vue-treeselect--disabled .vue-treeselect__control {
  background-color: #f5f7fa;
  cursor: not-allowed;
}
.sendentpno .vue-treeselect--disabled .vue-treeselect__single-value {
  color: #c0c4cc;
}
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