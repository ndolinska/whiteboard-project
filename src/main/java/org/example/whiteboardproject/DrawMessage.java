package org.example.whiteboardproject;

import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class DrawMessage {
    private int prevX;
    private int prevY;
    private int currentX;
    private int currentY;
}