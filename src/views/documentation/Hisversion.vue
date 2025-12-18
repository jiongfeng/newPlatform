<template>
  <div class="app-container">
    <el-row>
      <el-col :span="24" v-for="(value, index) in versionList" :key="index">
        <el-card :body-style="{ padding: '0px' }">
          <div style="padding: 14px;">
            <span style="font-size: 16px;font-weight:bolder">版本号：V{{ value.version }}</span>
            <el-input
              v-model="value.desc"
              type="textarea"
              readonly
              rows="10"
            />
            <div class="bottom clearfix">
              <time class="time" style="font-size: 14px;"> 日志更新时间：{{ value.regtime }}</time>
            </div>
          </div>
        </el-card>
        <el-divider><i class="el-icon-document"></i></el-divider>
      </el-col>
    </el-row>
  </div>
</template>

<script>
  import {getVersionList} from "@/api/version";

  export default {
    name: "Hisversion",
    data() {
      return {
        versionList: [],
      }
    },
    mounted() {
      this.showVersionDialog()
    },
    methods: {
      async showVersionDialog() {
        const res = await getVersionList()
        this.versionList = res.list;
        this.versionList.sort(this.sortByVersion)
        // this.dialogVisible = true;
      },
      sortByVersion(x,y){
        let v1 = x.version;
        let v2 = y.version;
        if (v1 === v2) {
          return 0;
        }

        const vs1 = v1.split(".").map(a => parseInt(a));
        const vs2 = v2.split(".").map(a => parseInt(a));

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
    }
  }
</script>

<style scoped>

</style>
