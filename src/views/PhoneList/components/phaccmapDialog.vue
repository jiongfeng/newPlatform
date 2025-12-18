<template>
  <div>
    <el-dialog :title="formModel.type === 'add' ? '手机号码名单映射' : formModel.type === 'update' ? '编辑手机名单映射' : '浏览手机名单映射'"
               :visible="visible"
               @close="close"
               :close-on-click-modal="false"
               width="60%"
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
            <el-form-item label="优先序号"
                          prop="preferno"
                          class="elform">
              <el-input-number :min="1"
                               :max="9999"
                               v-model="formModel.preferno"
                               size="small"
                               style="width: 40%;"
                               :disabled="formModel.type == 'readOnly'"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="名单编号"
                          prop="lstcode"
                          class="elform">
              <el-select v-model="formModel.lstcode"
                         size="small"
                         filterable
                         clearable
                         style="width: 70%;"
                         placeholder="请选择"
                         :disabled="formModel.type == 'readOnly'">
                <el-option v-for="item in phlstinfoOptions"
                           :key="item.value"
                           :label="item.label"
                           :value="item.value">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <!-- <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="账号等级">
              <el-select @change="custlvlistChange"
                         filterable
                         multiple
                         size="mini"
                         placeholder="请选择"
                         style="width:100%"
                         v-model="formModel.custlvllist">
                <el-option :key="item.value"
                           :label="item.label"
                           :value="item.value"
                           v-for="item in customerLevelOptions">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row> -->
        <!-- <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="签名列表"
                          prop="signlist">
              <el-tooltip content="多个签名用“,”隔开,“*”为所有"
                          placement="top">
                <el-input @blur="blurSignstrlist"
                          type="textarea"
                          :rows="3"
                          placeholder="多个签名用“,”隔开,“*”为所有"
                          v-model="formModel.signlist"
                          :disabled="formModel.type == 'readOnly'">
                </el-input>
              </el-tooltip>
            </el-form-item>
          </el-col>
        </el-row> -->
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="状态"
                          class="elform"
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
          <el-col :span="12">
            <el-form-item label="采取动作"
                          class="elform"
                          prop="permit">
              <el-radio-group v-model="formModel.permit"
                              :disabled="formModel.type == 'readOnly'">
                <el-radio label="0">黑名单-在列表中拦截</el-radio>
                <!-- <el-radio label="1">白名单-仅在列表中允许</el-radio>
                <el-radio label="2">红名单-在列表中放行</el-radio> -->
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="有效日期"
                          class="elform">
              <el-date-picker v-model="datetimerange"
                              :clearable="false"
                              :editable="false"
                              type="daterange"
                              :value-format="'yyyy-MM-dd'"
                              size="small"
                              style="width:70%"
                              placeholder="选择时间范围"
                              :disabled="formModel.type == 'readOnly'">
              </el-date-picker>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="备注"
                          prop="remark"
                          class="elform">
              <el-input type="textarea"
                        :autosize="{ minRows: 2, maxRows: 4 }"
                        v-model="formModel.remark"
                        :maxlength="80"
                        size="small"
                        :disabled="formModel.type == 'readOnly'"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="resets('formModel')"
                   v-if="formModel.type == 'add'"
                   :disabled="showModel.loading">重置</el-button>
        <el-button type="primary"
                   @click="submitForm('formModel')"
                   v-if="formModel.type != 'readOnly'"
                   :disabled="showModel.loading">保存</el-button>
        <el-button type="primary"
                   @click="formModel.type = 'update'"
                   v-if="formModel.type == 'readOnly'"
                   :disabled="showModel.loading">编辑</el-button>
        <el-button @click="close">
          关闭
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import {
  saveAddLstMap,
  saveLstMap,
  getLstMapDetail,
  getCustomerLevelList,
  getCustomerTypeList,
  getphlstList,
} from "@/api/PhoneList/phaccmap";
import { paramsToFormData } from "@/utils/tools";
import { getCommonEntpNoLst } from "@/api/commonApi"


export default {
  name: "phaccmap-dialog",
  components: {},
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
        // this.resets('formModel');

        if (this.id != "0") {
          // 修改
          this.formModel.type = 'readOnly';
          this.getInfo(this.id);
        } else {
          // 新增
          this.getAddTime();
          this.formModel.type = 'add';
        }
      }
    },
  },
  data () {
    var that = this;
    return {
      formModel: {
        id: "0",
        preferno: 100,
        custno: "*",
        custlvllist: ["*"],
        custtplist: ["*"],
        custindylist: ["*"],
        signlist: "*",
        lstcode: "",
        permit: "0",
        enabledate: "",
        disabledate: "",
        state: "0",
        remark: "",
        lasttime: "",
        type: "add",
      },
      rules: {
        custno: [
          { required: true, message: "请输入短信账号", trigger: "change" },
        ],
        signlist: [
          { required: true, message: "请输入签名列表", trigger: "blur" },
          { min: 1, max: 255, message: "请输入1~255个字", trigger: "blur" }, // edit by sys 20220802
          {
            validator: function (rule, value, callback) {
              var signstrlistArr = value.split(",");
              // 若出现*，则不能有其他签名
              for (var i = 0; i < signstrlistArr.length; i++) {
                if (signstrlistArr[i] == "*" && signstrlistArr.length > 1) {
                  callback(new Error("存在*与其他签名"));
                }
              }
              // 单个字符1-10字符
              for (var i in signstrlistArr) {
                var signLength = signstrlistArr[i].length;
                if (signLength < 1 || signLength > 20) {
                  callback(
                    new Error(
                      "单个签名1~20个字，【" +
                      signstrlistArr[i] +
                      "】签名长度错误"
                    )
                  );
                }
              }
              if (/【|】/g.test(value) === true) {
                callback(new Error("签名列表存在非法字符：中文中括号"));
              }
              callback();
            },
            trigger: "blur",
          },
        ],
        lstcode: [
          { required: true, message: "请选择名单编号", trigger: "change" },
        ],
        remark: [
          { min: 0, max: 60, message: "请输入1~60个字符" },
        ],
        preferno: [
          { required: true, message: "请输入优先序号", trigger: "blur" },
          {
            validator: function (rule, value, callback) {
              if (!value) {
                that.formModel.preferno = '100'
              }
              callback();
            }
          }
        ]
      },
      datetimerange: [],
      customerOptions: [{ value: "*", label: "*-所有机构" }],
      customerLevelOptions: [],
      customerTpListOptions: [{ value: "*", label: "全部" }],
      customerIndyListOptions: [{ value: "*", label: "全部" }],
      phlstinfoOptions: [], // 去除‘请选择’选项
      showModel: {
        loading: false, // 弹框是否加载中
      },
    };
  },

  async mounted () {
    // await this.getCustomerList();
    await this.getCommonEntpNoLst();
    await this.getCustomerLevelList();
    await this.getCustomerTypeList();
    await this.getphlstList();
  },

  methods: {
    async getAddTime () {
      /* 初始化时间 */
      var dateNow = new Date();
      var date = {
        year: dateNow.getFullYear(),
        month: dateNow.getMonth() + 1,
        day: dateNow.getDate(),
      };
      this.formModel.enabledate =
        date.year +
        "-" +
        (date.month >= 10 ? date.month : "0" + date.month) +
        "-" +
        (date.day >= 10 ? date.day : "0" + date.day); // 开始时间
      dateNow.setFullYear(dateNow.getFullYear() + 30);
      date = {
        year: dateNow.getFullYear(),
        month: dateNow.getMonth() + 1,
        day: dateNow.getDate(),
      };
      this.formModel.disabledate =
        date.year +
        "-" +
        (date.month >= 10 ? date.month : "0" + date.month) +
        "-" +
        (date.day >= 10 ? date.day : "0" + date.day); // 结束时间
      this.datetimerange = [];
      this.datetimerange.push(this.formModel.enabledate);
      this.datetimerange.push(this.formModel.disabledate);
    },
    // 获取单条信息
    async getInfo (uid) {
      this.showModel.loading = true;

      const res = await getLstMapDetail(paramsToFormData({ id: uid }));
      if (res.rspcode === "00000") {
        /* 给Vue的Data赋值 */
        this.formModel.id = res.id;
        this.formModel.preferno = res.preferno;
        this.formModel.custno = res.custno;
        this.formModel.signlist = res.signlist;
        this.formModel.lstcode = res.lstcode;
        this.formModel.permit = res.permit;
        this.formModel.state = res.state;
        this.formModel.remark = res.remark;
        this.formModel.lasttime = res.lasttime;

        this.datetimerange = [res.enabledate, res.disabledate
          // new Date(
          //   res.enabledate.replace(/^(\d{4})(\d{2})(\d{2})$/, "$1/$2/$3")
          // ),
          // new Date(
          //   res.disabledate.replace(/^(\d{4})(\d{2})(\d{2})$/, "$1/$2/$3")
          // ),
        ];
        /* 多选控件设置值 */
        this.formModel.custlvllist = [res.custlvllist];
        // .replace(/^,*|,*$/g, "")

        this.formModel.custtplist = res.custtplist;
        // .replace(/^,*|,*$/g, "")
        this.formModel.custindylist = res.custindylist;
        // .replace(/^,*|,*$/g, "")
        /* 获取手机名单列表 */
        this.getphlstList();
      }
      // else {
      //   this.$message.error(res.rspmsg);
      // }
      this.showModel.loading = false;
    },
    // 签名列表失去焦点事件
    // blurSignstrlist () {
    //   var signList = this.formModel.signlist;
    //   var signArr = signList.split(/[,，]/); // 以'，'或','分隔签名字符串，获得签名数组
    //   // 去除数组中所有等于空的项
    //   for (var i = 0; i < signArr.length; i++) {
    //     if (signArr[i] == "" || typeof signArr[i] == "undefined") {
    //       signArr.splice(i, 1);
    //       i = i - 1;
    //     }
    //   }

    //   // 签名列表数组超过3个，就返回3个签名来提示
    //   var repeatSign = this.checkUniqueArr(signArr); // 签名数组去重
    //   if (repeatSign.length > 0 && repeatSign.length < 4) {
    //     toastr.error('"' + repeatSign.join(",&emsp;") + '" 签名重复，已去重！');
    //   } else if (repeatSign.length > 3) {
    //     repeatSign.splice(3, 1);
    //     toastr.error(
    //       '"' + repeatSign.join(",&emsp;") + '" 等签名重复，已去重！'
    //     );
    //   }

    //   this.formModel.signlist = signArr.join(","); // 转移长度判断至rule里面 mov by sys 20220729
    // },
    // 检查重复项并去重重复项,大于三项则返回三项
    // checkUniqueArr (arr) {
    //   var result = [],
    //     hash = {};
    //   for (var i = 0, elem; (elem = arr[i]) != null; i++) {
    //     if (!hash[elem]) {
    //       hash[elem] = true;
    //     } else {
    //       if (-1 === result.indexOf(elem) && result.length < 4) {
    //         result.push(elem);
    //       }
    //       arr.splice(i, 1);
    //       i = i - 1;
    //     }
    //   }
    //   return result;
    // },
    // 获取机构列表 add by zhy 20230712
    async getCommonEntpNoLst () {
      await getCommonEntpNoLst()
        .then(async (res) => {
          for (let i = 0; i < res.data.length; i++) {
            this.customerOptions.push({
              value: res.data[i].entpid,
              label: `${res.data[i].entpid} - ${res.data[i].entpname}`,
            });
          }
        })
    },
    compare: function (obj1, obj2) {
      var val1 = obj1.value;
      var val2 = obj2.value;
      if (val1 < val2) {
        return -1;
      } else if (val1 > val2) {
        return 1;
      } else {
        return 0;
      }
    },
    // 获取账号等级列表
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
      this.customerLevelOptions = list;
    },
    // 获取客户类型列表
    async getCustomerTypeList () {
      let list = [{ value: "*", label: "全部" }];
      const formData = new FormData();
      formData.append("prmtp", "CUSTLP");
      const res = await getCustomerTypeList(formData);
      if (res.rspcode !== "00000") {
        return list;
      }
      const data = res.data;
      for (let i = 0; i < data.length; i++) {
        list.push({ value: data[i].prmcode, label: data[i].prmnm });
      }
      this.customerTpListOptions = list;
      return list;
    },

    // 提交表单
    async submitForm (formName) {
      const valid = await new Promise((resolve, reject) =>
        this.$refs[formName].validate((valid) => resolve(valid))
      );

      if (valid) {
        if (this.type === "add") {
          await this.addInfo();
        } else {
          await this.updateInfo();
        }
      } else {
        this.$message.error("验证错误！");
      }
      this.showModel.loading = false;
    },

    // 新增信息
    async addInfo () {
      this.showModel.loading = true;
      this.formModel.type = "add";
      const formData = new FormData();
      for (const i in this.formModel) {
        formData.append(i, this.formModel[i]);
      }
      formData.append('enabledate', this.datetimerange[0])
      formData.append('disabledate', this.datetimerange[1])
      await saveAddLstMap(formData).then(async (res) => {
        if (res.rspcode === "00000") {
          this.$message.success("添加成功");
          this.close();
          this.$emit("get-data");
          this.showModel.loading = false;
        }
      });
      this.showModel.loading = false;
    },

    // 更新信息
    async updateInfo () {
      // var this = this;
      this.showModel.loading = true;
      this.formModel.type = "update";
      const formData = new FormData();
      for (const i in this.formModel) {
        formData.append(i, this.formModel[i]);
      }
      formData.append('enabledate', this.datetimerange[0])
      formData.append('disabledate', this.datetimerange[1])
      const res = await saveLstMap(formData);
      if (res.rspcode === "00000") {
        this.$message.success("更新成功");
        this.showModel.loading = false;
        this.close();
        this.$emit("get-data");
      }
      this.showModel.loading = false;
    },

    // 重置数据
    resets (formName) {
      this.formModel.preferno = 100;
      this.formModel.custno = "*";
      this.formModel.lstcode = "";
      this.formModel.signlist = "*";
      this.formModel.state = "0";
      this.formModel.permit = "0";
      this.formModel.remark = "";
      this.$refs[formName].resetFields();
      this.getAddTime();
    },
    // 关闭弹窗事件
    close () {
      this.$emit("update:visible", false);
      this.resets('formModel');
    },
    //名单定义单选控件（获取名单定义列表）
    async getphlstList () {
      var list = [];
      const formData = new FormData();
      formData.append("Branch", '*');
      const res = await getphlstList(formData);
      if (res.rspcode !== "00000") {
        return list;
      }
      var data = res.data;
      for (var i = 0; i < data.length; i++) {
        list.push({
          value: data[i].lstcode,
          label: data[i].lstcode + "-" + data[i].lstname,
        });
      }
      this.phlstinfoOptions = list;
    },
    /* 账号等级多选选中事件 */
    custlvlistChange (data) {
      if (data.length == 0) {
        this.formModel.custlvllist = []
      } else {
        var index = data.includes("*");         //找出“*”所在的索引
        if (index > -1) {         //若有“*”，则删除数组中的其他元素
          this.formModel.custlvllist = ["*"];
        }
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
.elform {
  margin-bottom: 10px !important;
}
</style>