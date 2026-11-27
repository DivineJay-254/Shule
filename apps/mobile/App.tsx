import React from "react";
import { SafeAreaView, ScrollView, Text, View, Pressable, StyleSheet } from "react-native";
import { StatusBar } from "expo-status-bar";

export default function App(){
  return <SafeAreaView style={s.safe}><StatusBar style="dark"/><ScrollView contentContainerStyle={s.page}>
    <Text style={s.brand}>shule</Text><Text style={s.kicker}>LEARNING WITHOUT BOUNDARIES</Text>
    <View style={s.hero}><Text style={s.title}>Your learning journey starts here.</Text><Text style={s.body}>Learn, practise and explore science through guided activities.</Text><Pressable style={s.button}><Text style={s.buttonText}>Continue learning</Text></Pressable></View>
    <Text style={s.heading}>Explore Shule</Text>
    {["Learning library","Practice and revision","Virtual science labs","Ask the AI tutor","My progress"].map(x=><View key={x} style={s.card}><Text style={s.cardTitle}>{x}</Text><Text style={s.body}>Mobile feature foundation — connect to the shared Supabase project as the next implementation step.</Text></View>)}
    <Text style={s.note}>This mobile shell is not yet feature-equivalent to the web app. Offline database, sign-in and synchronization are still to be implemented.</Text>
  </ScrollView></SafeAreaView>
}
const s=StyleSheet.create({safe:{flex:1,backgroundColor:"#f5f7f4"},page:{padding:22,gap:15},brand:{fontSize:34,fontWeight:"900",color:"#176b52"},kicker:{fontSize:10,letterSpacing:2,color:"#63716c",marginTop:-15},hero:{backgroundColor:"#e4f1e9",padding:22,borderRadius:20,marginTop:12},title:{fontSize:29,fontWeight:"800",color:"#17221f"},body:{fontSize:14,lineHeight:21,color:"#63716c",marginTop:8},button:{backgroundColor:"#176b52",padding:14,borderRadius:12,alignSelf:"flex-start",marginTop:18},buttonText:{color:"white",fontWeight:"700"},heading:{fontSize:22,fontWeight:"800",marginTop:10,color:"#17221f"},card:{backgroundColor:"white",borderWidth:1,borderColor:"#e2e9e4",padding:17,borderRadius:16},cardTitle:{fontWeight:"800",fontSize:17,color:"#17221f"},note:{color:"#63716c",fontSize:12,lineHeight:18,marginVertical:10}});
