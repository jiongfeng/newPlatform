<template>
  <el-dialog :title="
      detailModel.type == 'add'
        ? '新增内容敏感词'
        : detailModel.type == 'update'
        ? '编辑内容敏感词'
        : '浏览内容敏感词'
    "
             :visible="visible"
             width="50%"
             top="15vh"
             :close-on-click-modal="false"
             @close="close">
    <el-form :model="detailModel"
             :rules="rules"
             ref="detailModel"
             v-loading="showModel.loading"
             label-width="100px">
      <el-row :gutter="20">
        <el-col :span="24">
          <el-form-item label="等级"
                        prop="chklvl">
            <el-input-number :max="99999"
                             :min="1000"
                             @change="chklvlChange"
                             :disabled="detailModel.type == 'readOnly'"
                             v-model="detailModel.chklvl"></el-input-number>
            <span class="red"
                  style="font-size: 12px">&nbsp;&nbsp;小于1000无效，大于等于10000系统级</span>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <!-- <el-col :span="12">
          <el-form-item label="通道列表"
                        prop="chnllist">
            <el-select v-model="detailModel.chnllist"
                       multiple
                       clearable
                       filterable
                       placeholder="请选择"
                       @change="chnllistChange"
                       :disabled="detailModel.type == 'readOnly'"
                       style="width: 100%">
              <el-option v-for="item in showModel.chnlOptions"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col> -->
        <el-col :span="12">
          <!-- <el-form-item label="账号等级"
                        prop="custlvllist">
            <el-select @change="custlvlistChange"
                       filterable
                       multiple
                       placeholder="请选择"
                       style="width: 100%"
                       :disabled="detailModel.type == 'readOnly'"
                       v-model="detailModel.custlvllist">
              <el-option :key="item.value"
                         :label="item.label"
                         :value="item.value"
                         v-for="item in showModel.customerLevelOptions">
              </el-option>
            </el-select>
          </el-form-item> -->
        </el-col>
        <el-col :span="12">
          <el-form-item label="短信账号"
                        prop="custno"
                        required>
            <el-select @change="custnoChange"
                       class="selector"
                       clearable
                       filterable
                       placeholder="请选择"
                       :disabled="detailModel.type == 'readOnly'"
                       style="width: 100%"
                       v-model="detailModel.custno">
              <el-option :key="item.value"
                         :label="item.label"
                         :value="item.value"
                         v-for="item in searchModel.customerOptions">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="24">
          <el-form-item label="正则表达式"
                        prop="regexpr">
            <el-input v-model="detailModel.regexpr"
                      @blur="regblur"
                      :disabled="detailModel.type == 'readOnly'">
              <template slot="suffix">
                <el-tooltip class="item"
                            effect="dark"
                            :content="detailModel.regexpr"
                            placement="right">
                  <i class="el-icon-more-outline"
                     v-show="detailModel.regexpr.length > 18"></i>
                </el-tooltip>
              </template>
            </el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="状态"
                        prop="state">
            <el-radio-group v-model="detailModel.state"
                            :disabled="detailModel.type == 'readOnly'">
              <el-radio label="0">启用</el-radio>
              <el-radio label="1">停用</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
        <!--        <el-col :span="12"></el-col>-->
      </el-row>
      <el-row :gutter="20">
        <el-col :span="24">
          <el-form-item label="备注"
                        prop="remark">
            <el-input type="textarea"
                      :disabled="detailModel.type == 'readOnly'"
                      v-model="detailModel.remark"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <el-button @click="resetForm('detailModel')"
                 v-if="detailModel.type == 'add'"
                 :disabled="showModel.loading">
        重置
      </el-button>
      <el-button type="primary"
                 @click="submitForm('detailModel')"
                 v-if="detailModel.type != 'readOnly'"
                 :disabled="showModel.loading">
        保存
      </el-button>
      <el-button type="primary"
                 @click="detailModel.type = 'update'"
                 v-if="detailModel.type == 'readOnly'"
                 :disabled="showModel.loading">
        编辑
      </el-button>
      <el-button @click="close">
        关闭
      </el-button>
    </template>
  </el-dialog>
</template>

<script>
import { getKwDetail, getSave, getUpdate } from "@/api/bkeyword";
import { paramsToFormData } from "@/utils/tools";
import { getChnlNoLst } from "@/api/commonApi";
import { getCustomerLevelList } from "@/api/PhoneList/phaccmap";
import { getCustNoList } from "@/utils/commonRequests";

export default {
  name: "bkword-dialog",
  props: ["visible", "id", "options"],
  watch: {
    visible (value, oldValue) {
      if (value) {
        this.$nextTick(() => {
          this.resetForm("detailModel");
        });
        this.GetChnlNoLsts();
        this.GetCustNoList();
        this.getCustomerLevelList();
        if (this.id != "0") {
          this.detailModel.type = "readOnly";
          this.getInfo(this.id);
        } else {
          this.detailModel.type = "add";
        }
      }
    },
  },

  data () {
    return {
      detailModel: {
        id: "0",
        chnlno: "*",
        chklvl: "1000",
        explains: "",
        keytp: "",
        custno: "*",
        regexpr: "",
        state: "0",
        remark: "",
        type: "",
        chnllist: [],
        taglist: "", // 敏感词分组标签 add by hxl 20190822
        custindylist: '*',
        custtplist: '*',
        custlvllist: [],
      },
      showModel: {
        taglist: ["*"],
        taglistOptions: [], // 敏感词分组标签 add by hxl 20190822 下拉框里的标签
        chnlOptions: [],
        customerLevelOptions: [],
        loading: false
      },
      rules: {
        chklvl: [
          {
            type: "number",
            required: true,
            message: "请输入等级",
            trigger: "blur"
          }
        ],
        custno: [
          {
            required: true,
            message: "请选择短信账号",
            trigger: "change"
          }
        ],
        regexpr: [
          {
            required: true,
            message: "请输入正则表达式",
            trigger: "blur"
          },
          {
            min: 0,
            max: 255,
            message: "请输入1~255个字符",
            trigger: "blur"
          }
        ],
        remark: [
          {
            min: 0,
            max: 255,
            message: "请输入1~255个字符",
            trigger: "blur"
          }
        ],
        chnllist: [
          {
            required: true,
            message: "请选择通道列表",
            trigger: "change"
          }
        ],
        custlvllist: [
          {
            required: true,
            message: "请选择短信账号",
            trigger: "change"
          }
        ]
      },
      searchModel: {
        customerOptions: [],
      },
      // formLabelWidth: '120px',//表单标签的宽度
      // type: 'add',//内容敏感词的新增、编辑
      // //控制新增内容敏感词dialog的打开和关闭
      // dialogVisible: false,
      // //标签选择
      // tagSel: false,
      // //内容敏感词
      // detailModel: {
      //   custno: '',
      //   msgcont: '',
      //   taglist: '',// 敏感词分组标签 add by hxl 20190822
      //   regexpr: ''// 正则表达式 add by hxl 20190822
      // },
      // detailModel: {
      //   id: '0',
      //   chnlno: '*',
      //   chklvl: '1000',
      //   explains: '',
      //   keytp: '',
      //   custno: '*',
      //   regexpr: '',
      //   state: '0',
      //   remark: '',
      //   type: '',
      //   taglist: ['*']// 敏感词分组标签 add by hxl 20190822
      // },
      // secondaryModel: {
      //   customerOptions: [
      //     {value: '*', label: '*-所有账号'}
      //   ],
      //   taglist: ['*'],
      //   //弹框里的分组标签
      //   taglistOptions: [// 敏感词分组标签 add by hxl 20190822
      //     {value: '*', label: '*-不分组'}
      //   ]
      // },
      //
      // //新增内容敏感词验证规则
      // rules: {
      //   msgcont: [
      //     {required: true, message: '请输入短信内容', trigger: 'blur'}
      //   ],
      //   regexpr: [
      //     {required: true, message: '请输入正则表达式', trigger: 'blur'},
      //     {min: 0, max: 255, message: '请输入1~255个字符', trigger: 'blur'}
      //   ],
      //   remark: [
      //     {min: 0, max: 255, message: '请输入1~255个字符', trigger: 'blur'}
      //   ],
      //   // 选择标签后清除验证提示 edit by czd 2020/5/15
      //   taglist: [
      //     {required: true, message: '请选择标签', trigger: 'change'}
      //   ],
      //
      // },
      // showModel: {
      //   customerListOptions: [],//敏感词检查里的发送账号
      //   taglistOptions: [], // 敏感词分组标签 add by hxl 20190822 下拉框里的标签
      // },
    };
  },
  methods: {
    /* 关闭弹窗事件 */
    close () {
      this.$emit("update:visible", false);
    },
    // 获取短信账号
    async GetCustNoList () {
      this.showModel.loading = true
      const list = await getCustNoList()
      this.searchModel.customerOptions = list
      this.searchModel.customerOptions.unshift({ value: '*', label: '*-全部短信账号' })
      this.showModel.loading = false
    },
    // 重置表单
    resetForm (formName) {
      this.$refs[formName].resetFields();
      this.showModel.taglist = ["*"];
    },
    taglistValidator (rule, value, callback) {
      if (this.showModel.taglist.length === 0) {
        callback(new Error(rule.message));
      }
      callback();
    },
    /* 支持敏感词组类型多选选中事件 add by hxl 20190823 */
    tagChange (data) {
      let index = data.indexOf("*"); //找出“*”所在的索引
      if (index > -1 && data.length > 1) {
        //若有“*”，则删除数组中的其他元素
        this.showModel.taglist = ["*"];
      }
      // if(this.detailModel.chklvl >= 10000 && this.secondaryModel.taglist.join(',') != '*'){
      //     toastr.error("您已选择分组标签，敏感词等级不能为系统级（>=10000）");
      //     return;
      // }
    },
    //将正则表达式中的多个“|”替换为一个 add by wcy 20210809
    regblur (e) {
      if (e.target.value.length != 0) {
        let newreg = e.target.value.replace(/\|+/g, "|");
        this.detailModel.regexpr = newreg;
      }
    },
    submitForm (formName) {
      this.$refs[formName].validate((valid) => {
        if (valid) {
          this.detailModel.taglist = this.showModel.taglist.join(",");
          /* 验证正则 */
          if (!this.regExpr()) return;
          if (this.detailModel.chklvl >= 10000 && this.detailModel.custno != "*") {
            this.$message.error(
              "您已选择短信账号，敏感词等级不能为系统级（>=10000）"
            );
          } else {
            if (this.id == "0") {
              this.addInfo();
            } else {
              this.updateInfo();
            }
          }
        } else {
          this.$message.error("验证错误");
          return false;
        }
      });
    },
    /* 测试正则表达式 */
    regExpr () {
      let str = this.detailModel.regexpr;
      let strArray = str.split("&");
      for (let i = 0; i < strArray.length; i++) {
        str = this.m1(strArray[i]);
        let startStr = strArray[i].indexOf("(");
        if (startStr == -1 || !/[()]/.test(str) == false) {
          this.$message.error("正则表达式 " + strArray[i] + " 附近语法有误");
          return false;
        }
      }
      return true;
    },
    /*测试正则表达式*/
    m1: function m1 (str) {
      if (/[(][^()]*[)]/.test(str)) {
        str = str.replace(/[(][^()]*[)]/g, "");
        return m1(str);
      } else {
        return str;
      }
    },
    async addInfo () {
      let params = {}
      params.id = this.detailModel.id
      params.chnlno = this.detailModel.chnlno
      params.chklvl = this.detailModel.chklvl
      params.explains = this.detailModel.explains
      params.keytp = this.detailModel.keytp
      params.chnllist = this.detailModel.chnllist.join(', ')
      params.custlvllist = this.detailModel.custlvllist.join(', ')
      params.custindylist = this.detailModel.custindylist
      params.custtplist = this.detailModel.custtplist
      params.custno = this.detailModel.custno
      params.regexpr = this.detailModel.regexpr
      params.state = this.detailModel.state
      params.remark = this.detailModel.remark
      params.type = this.detailModel.type
      const res = await getSave(paramsToFormData(params));
      if (res.rspcode === "00000") {
        this.$message.success("保存成功");
        this.$emit("update:visible", false);
        this.$emit("get-data");
      }
    },
    async updateInfo () {
      const res = await getUpdate(paramsToFormData(this.detailModel));
      if (res.rspcode === "00000") {
        this.$message.success("保存成功");
        this.$emit("update:visible", false);
        this.$emit("get-data");
      }
    },
    async getInfo (uid) {
      this.showModel.loading = true
      const res = await getKwDetail(paramsToFormData({ id: uid }));
      if (res.rspcode === "00000") {
        /* 给Vue的Data赋值 */
        for (let p in this.detailModel) {
          if (res[p]) {
            this.detailModel[p] = res[p];
          }
        }
        this.detailModel.custlvllist = res.custlvllist.split(', ')
        this.showModel.customerLevelOptions
        this.detailModel.chnllist = res.chnllist.split(', ')
        /* 多选控件设置值 */
        this.showModel.custlvllist = res.custlvllist
          .replace(/^,*|,*$/g, "")
          .split(",");
        this.showModel.loading = false
      }
    },
    /* 等级事件*  add by zhy 20230712 */
    chklvlChange (data) {
      this.detailModel.chklvl = data;
      if (this.detailModel.chklvl >= 10000 && this.detailModel.custno != "*") {
        this.$message.error(
          "您已选择短信账号，敏感词等级不能为系统级（>=10000）"
        );
      }
    },
    /* 通达编号多选选中事件 add by zhy 20230712 */
    chnllistChange (data) {
      var index = data.indexOf("*"); //找出“*”所在的索引
      if (index > -1 && data.length > 1) {
        //若有“*”，则删除数组中的其他元素
        this.detailModel.chnllist = ["*"];
      }
    },
    /* 账号等级多选选中事件 add by zhy 20230712 */
    custlvlistChange (data) {
      var index = data.indexOf("*"); //找出“*”所在的索引
      if (index > -1 && data.length > 1) {
        //若有“*”，则删除数组中的其他元素
        this.detailModel.custlvllist = ["*"];
      }
    },
    /* 短信账号事件  add by zhy 20230712 */
    custnoChange () {
      if (this.detailModel.chklvl >= 10000 && this.detailModel.custno != "*") {
        this.$message.error(
          "您已选择短信账号，敏感词等级不能为系统级（>=10000）"
        );
      }
    },
    // 获取通道列表 add by zhy 20230712
    async GetChnlNoLsts () {
      let list = [{ value: "*", label: "全部" }];
      const res = await getChnlNoLst();
      if (res.rspcode === "00000") {
        for (let i = 0; i < res.data.length; i++) {
          list.push({
            value: res.data[i].chnlno,
            label: res.data[i].chnlno + "-" + res.data[i].chnlname,
          });
        }
        this.showModel.chnlOptions = list;
      }
    },

    // 获取账号等级列表 add by zhy 20230712
    async getCustomerLevelList () {
      let list = [{ value: "*", label: "全部" }];
      const formData = new FormData();
      formData.append("prmtp", "CUSTLVL");
      const res = await getCustomerLevelList(formData);
      if (res.rspcode !== "00000") {
        return list;
      }
      const data = res.data;
      for (let i = 0; i < data.length; i++) {
        list.push({ value: data[i].prmcode, label: data[i].prmnm });
      }
      this.showModel.customerLevelOptions = list;
      return list;
    },
  },
};
</script>

<style scoped>
>>> .el-dialog__body {
  padding-top: 0;
  padding-bottom: 0;
}
</style>
