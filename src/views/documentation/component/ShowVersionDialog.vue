<template>
  <el-dialog :visible="visible" title="更新公告" @close="close" top="5vh">
    <el-row>
      <el-col :span="24" v-for="(value, index) in versionList" :key="index">
        <el-card :body-style="{ padding: '0px' }">
          <div style="padding: 14px">
            <span style="font-size: 16px; font-weight: bolder"
              >版本号：V{{ value.version }}</span
            >
            <p style="padding:5px;">
              {{value.desc}}
            </p>
            <div class="bottom clearfix">
              <span class="time" style="font-size: 14px; float: right;">
                更新时间：{{ value.regtime }}</span
              >
            </div>
          </div>
        </el-card>
        <br>
      </el-col>
    </el-row>
  </el-dialog>
</template>

<script>
import DropdownMenu from "@/components/Share/DropdownMenu";
import { getVersionList } from "@/api/version";

export default {
  name: "Documentation",
  components: { DropdownMenu },
  props: {
    visible: {
      type: Boolean,
      default() {
        return false;
      },
    },
  },
  watch: {
    async visible(value, oldVal) {
      if (value) {
        const res = await getVersionList();
        this.versionList = res.list;
        this.versionList.sort(this.sortByVersion);
      }
    },
  },
  data() {
    return {
      versionList: [],
    };
  },
  methods: {
    /* 关闭弹窗事件 */
    close() {
      this.$emit("update:visible", false);
    },
    // 排序
    sortByVersion(x, y) {
      let v1 = x.version;
      let v2 = y.version;
      if (v1 === v2) {
        return 0;
      }

      const vs1 = v1.split(".").map((a) => parseInt(a));
      const vs2 = v2.split(".").map((a) => parseInt(a));

      const length = Math.min(vs1.length, vs2.length);
      for (let i = 0; i < length; i++) {
        if (vs1[i] > vs2[i]) {
          return -1;
        } else if (vs1[i] < vs2[i]) {
          return 1;
        }
      }

      if (length === vs1.length) {
        return 1;
      } else {
        return -1;
      }
    },
  },
};
</script>

<style scoped>
>>> .el-dialog__body {
  padding-top: 0;
}
>>> .el-dialog__footer {
  padding-top: 0;
}
</style>
