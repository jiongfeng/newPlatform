<template>
  <el-dialog
    :title="
      formModel.type == 'add'
        ? '新增运营商归属'
        : formModel.type == 'update'
        ? '编辑运营商归属'
        : '浏览运营商归属'
    "
    :visible="visible"
    top="15vh"
    :close-on-click-modal="false"
    @close="close"
  >
    <el-form
      :model="formModel"
      :rules="rules"
      ref="formModel"
      v-loading="showModel.loading"
      label-width="100px"
    >
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="运营商" prop="telecom">
            <el-select
              v-model="formModel.telecom"
              clearable
              filterable
              placeholder="请选择"
              :disabled="formModel.type != 'add'"
            >
              <el-option
                v-for="item in showModel.teletpOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              >
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="状态" prop="state">
            <el-radio-group
              v-model="formModel.state"
              disabled
            >
              <el-radio label="0">启用</el-radio>
              <el-radio label="1">停用</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <!-- <el-col :span="12">
          <el-form-item label="运营商号段" prop="segment" v-show="isTri">
            <el-input
              v-model="formModel.segment"
              type="textarea"
              placeholder="一行一条号段"
              :autosize="{ minRows: 10, maxRows: 16}"
              @blur="blurSegment"
              :disabled="formModel.type == 'readOnly'"
            ></el-input>
          </el-form-item>

        </el-col> -->
        <el-col :span="24">
          <el-form-item label="号段正则" prop="phoneset">
            <!-- <el-input v-model="formModel.phoneset"
                      type="textarea"
                      :autosize="{ minRows: 2, maxRows: 16}"
                      @blur="phoneblur"
                      :placeholder="!isTri && '请输入号段正则'"
                      :disabled="isTri || formModel.type == 'readOnly'"></el-input> -->
            <el-input
              v-model="formModel.phoneset"
              type="textarea"
              @blur="phoneblur"
              :autosize="{ minRows: 2, maxRows: 16 }"
              :disabled="formModel.type == 'readOnly'"
            ></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :gutter="20">
          <el-col :span="24">
            <el-form-item label="备注" prop="remark">
              <el-input
                type="textarea"
                :disabled="formModel.type == 'readOnly'"
                v-model="formModel.remark"
              ></el-input>
            </el-form-item>
          </el-col>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <el-button
        @click="resetForm('formModel')"
        v-if="formModel.type == 'add'"
        :disabled="showModel.loading"
      >
        重置
      </el-button>
      <el-button
        type="primary"
        @click="submitForm('formModel')"
        v-if="formModel.type != 'readOnly'"
        :disabled="showModel.loading"
      >
        保存
      </el-button>
      <el-button
        type="primary"
        @click="formModel.type = 'update'"
        v-if="formModel.type == 'readOnly'"
        :disabled="showModel.loading"
      >
        编辑
      </el-button>
      <el-button @click="close"> 关闭 </el-button>
    </template>
  </el-dialog>
</template>

<script>
import { paramsToFormData } from "@/utils/tools";
import {
  addPhoneset,
  getDetailPhone,
  updatePhoneset,
} from "@/api/basicSetting";

export default {
  name: "phoneset-dialog",
  props: ["visible", "id"],
  watch: {
    async visible(value, oldValue) {
      if (value) {
        this.$nextTick(() => {
          this.resetForm("formModel");
        });
        if (this.id != "0") {
          this.formModel.type = "readOnly";
          await this.getInfo(this.id);
        } else {
          this.formModel.type = "add";
        }
      }
    },
  },
  computed: {
    isTri() {
      return (
        this.formModel.telecom == "mobile" ||
        this.formModel.telecom == "unicom" ||
        this.formModel.telecom == "telecom"
      );
    },
    /* 正则to运营商号段 add by sys 20210402 */
    phoneset2segment() {
      return (phoneset) => {
        return phoneset
          .slice(3, -2)
          .replace(/\[0\-9\]\{\d\}/g, "")
          .split("|")
          .map(function (value) {
            return "1" + value.replace(/\(|\)/g, "");
          })
          .join("\n");
      };
    },
  },
  data() {
    return {
      formModel: {
        telecom: "all",
        teletp: "0",
        phoneset: "",
        state: "0",
        remark: "",
        type: "",
        // segment: '', // 运营商号段 add by sys 20210402
      },
      rules: {
        // 运营商为空时保存增加提示 add by czd 2020/5/15
        telecom: [
          { required: true, message: "请选择运营商", trigger: "change" },
        ],
        phoneset: [
          { required: true, message: "请输入号段正则", trigger: "blur" },
        ],
        remark: [
          { min: 0, max: 255, message: "请输入1~255个字符", trigger: "blur" },
        ],
        // 三大运营商时，运营商号段表单验证 add by sys 20210406
        segment: [
          { min: 0, max: 512, message: "请输入1~512个字符", trigger: "blur" },
          { validator: this.segmentValidator, trigger: "blur" },
        ],
      },
      showModel: {
        // 恢复所有和物联网 edit by czd 2020/5/15
        teletpOptions: [
          { value: "all", label: "所有" },
          { value: "mobile", label: "移动" },
          { value: "unicom", label: "联通" },
          { value: "telecom", label: "电信" },
          // {value: 'vir', label: '虚拟运营商'},
          { value: "iot", label: "物联网" },
          { value: "overseas", label: "国际" },
        ],
        loading: false,
      },
    };
  },
  methods: {
    /* 关闭弹窗事件 */
    close() {
      this.$emit("update:visible", false);
    },
    /* 运营商号段blur事件 add by sys 20210406 */
    blurSegment() {
      let list = this.formModel.segment
        .replace(/ /g, "")
        .split("\n")
        .filter((value) => {
          return value != "";
        });
      //去重
      let repeatList = [];
      let newlist = [];
      for (let i = 0; i < list.length; i++) {
        if (newlist.indexOf(list[i]) == -1) {
          newlist.push(list[i]);
        } else if (repeatList.indexOf(list[i]) == -1) {
          repeatList.push(list[i]);
        }
      }
      list = newlist;
      this.formModel.segment = list.join("\n");
      if (repeatList.length != 0) {
        this.$message.error(
          "运营商号段中，" +
            repeatList.join("，") +
            "出现多次重复，已将其自动去重！"
        );
      }
    },
    //将正则表达式中的多个“|”替换为一个 add by wcy 20210809
    phoneblur(e) {
      if (e.target.value.length != 0) {
        let newset = e.target.value.replace(/\|+/g, "|");
        this.formModel.phoneset = newset;
      }
    },
    /* 运营商号段to正则 add by sys 20210402 */
    segment2phoneset(segment) {
      let segmentList = segment.split("\n");

      // 按长度区分
      let segmentMap = [];
      for (let i = 0; i < segmentList.length; i++) {
        let length = segmentList[i].length;
        if (!segmentMap[length]) {
          segmentMap[length] = [segmentList[i].substring(1)];
        } else {
          segmentMap[length].push(segmentList[i].substring(1));
        }
      }

      // 遍历长度
      let phonesetMap = [];
      for (let i = 0; i < segmentMap.length; i++) {
        if (!segmentMap[i]) continue;
        let tmpList = [];
        segmentMap[i].sort();
        // 遍历内容
        for (let j = 0; j < segmentMap[i].length; j++) {
          let tmpStr = "(" + segmentMap[i][j] + ")";
          tmpList.push(tmpStr);
        }
        phonesetMap[i] = "((" + tmpList.join("|") + ")[0-9]{" + (11 - i) + "})";
      }
      // 去空
      phonesetMap = phonesetMap.filter(function (value) {
        return value != "";
      });
      let phoneset = "^1(" + phonesetMap.join("|") + ")$";
      return phoneset;
    },
    segmentValidator(rule, value, callback) {
      if (!this.isTri) {
        callback();
        // this.formModel.phoneset = ''; // 表单验证错误时，正则清空 下略 //这里会导致国际，互联网 运营商无法保存正则 edit by wcy 20230103
        return;
      }
      if (!value) {
        this.formModel.phoneset = "";
        callback(new Error("请输入运营商号段"));
        return;
      }
      let list = value.split("\n");
      let illegalList = []; // 统计错误的号段列表
      for (let i = 0; i < list.length; i++) {
        if (!/^\d{1,11}$/.test(list[i])) {
          illegalList.push(list[i]);
        }
      }
      if (illegalList.length != 0) {
        this.formModel.phoneset = "";
        callback(
          new Error("部分号段格式错误，如下： " + illegalList.join("， "))
        );
        return;
      }
      this.formModel.phoneset = this.segment2phoneset(value); // 表单验证正确时，修改正则
      callback();
    },
    // 重置表单
    resetForm(formName) {
      this.$refs[formName].resetFields();
    },
    // 提交账号信息表单
    submitForm(formName) {
      this.$refs[formName].validate((valid) => {
        if (valid) {
          // 运营商号段to正则 add by sys 20210406
          let data = {};
          for (let p in this.formModel) {
            if (this.formModel[p]) {
              data[p] = this.formModel[p];
            }
          }
          // if (this.isTri) {
          //   data.phoneset = this.segment2phoneset(data.segment);
          // }

          if (this.id == "0") {
            this.addInfo(data);
          } else {
            this.updateInfo(data);
          }
        } else {
          this.$message.error("验证错误");
          return false;
        }
      });
    },
    async addInfo(obj) {
      const res = await addPhoneset(paramsToFormData(obj));
      if (res.rspcode === "00000") {
        this.$message.success("保存成功");
        this.$emit("update:visible", false);
        this.$emit("get-data");
      }
    },
    async updateInfo(obj) {
      const res = await updatePhoneset(paramsToFormData(obj));
      if (res.rspcode === "00000") {
        this.$message.success("保存成功");
        this.$emit("update:visible", false);
        this.$emit("get-data");
      }
    },
    async getInfo(uid) {
      this.showModel.loading = true;
      const res = await getDetailPhone(paramsToFormData({ telecom: uid }));
      if (res.rspcode === "00000") {
        /* 给Vue的Data赋值 */
        for (let p in this.formModel) {
          if (res[p]) {
            this.formModel[p] = res[p];
          }
        }
        // 正则to运营商号段 add by sys 20210406
        this.formModel.segment = this.phoneset2segment(res.phoneset);
        this.showModel.loading = false;
      }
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
