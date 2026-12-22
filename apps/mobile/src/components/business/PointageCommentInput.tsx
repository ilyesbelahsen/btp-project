import { Text, TextInput, View } from "react-native";
import { MessageSquare } from "lucide-react-native";
import { COLORS } from "@/src/constants/theme";

const COMMENT_MAX_LENGTH = 500;

type PointageCommentInputProps = {
  value: string;
  onChange: (comment: string) => void;
};

export function PointageCommentInput({
  value,
  onChange,
}: PointageCommentInputProps) {
  return (
    <View className="bg-surface mx-4 mt-4 rounded-lg p-4 border border-stone-200">
      <View className="flex-row items-center gap-2 mb-2">
        <MessageSquare size={16} color={COLORS.primary} />
        <Text className="text-sm font-semibold text-gray-800">
          Commentaire terrain
        </Text>
      </View>
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder="Signaler un problème, un retard ou une information utile"
        placeholderTextColor={COLORS.muted}
        multiline
        maxLength={COMMENT_MAX_LENGTH}
        textAlignVertical="top"
        className="min-h-[88px] rounded-md border border-stone-300 bg-paper px-3 py-2 text-base text-gray-800"
        accessibilityLabel="Commentaire terrain"
      />
      <View className="flex-row items-center justify-between mt-2">
        <Text className="text-xs text-gray-600">
          {value.length}/{COMMENT_MAX_LENGTH}
        </Text>
      </View>
    </View>
  );
}
